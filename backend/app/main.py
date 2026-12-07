import io
import csv
import json
import logging
from contextlib import asynccontextmanager
from datetime import date, datetime, timedelta
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import ValidationError
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db, SessionLocal
from app.models import User, CanteenRecord, Recommendation
from app.schemas import (
    CanteenRecordCreate,
    ImportedCanteenRecord,
    PredictRequest,
    DecisionRequest,
    WasteQueryRequest
)
from app.estimator import calculate_demand_estimate
from app.demand_model import initialize_demand_model
from app.gemini_service import gemini_service
from app.ai_provider import get_ai_provider
from app.ai_engine import generate_waste_analysis_answer, build_records_summary
from app.seed import seed_database, reset_demo_database

# Create DB tables and seed initial demo data
seed_database()


logger = logging.getLogger("foodwise.api")


@asynccontextmanager
async def lifespan(app: FastAPI):
    db = SessionLocal()
    try:
        records = db.query(CanteenRecord).order_by(CanteenRecord.date.asc()).all()
        model_status = initialize_demand_model(records)
        if model_status["trained"]:
            logger.info(
                "Demand forecast is ready: %d historical records; typical validation error %.2f meals.",
                model_status["training_records"],
                model_status["validation_mae"],
            )
        else:
            logger.warning("Demand forecast is not trained: %s", model_status["message"])
    finally:
        db.close()
    yield


app = FastAPI(
    title="FoodWise AI Backend API",
    description="Meal demand planning and food-waste tracking for college canteens.",
    version="3.0.0",
    lifespan=lifespan,
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    provider = get_ai_provider()
    active_status = provider.get_status()
    gemini_status = gemini_service.get_status()
    return {
        "status": "ok",
        "app": "FoodWise AI",
        "version": "3.0.0",
        "active_provider": active_status.get("provider", "gemini"),
        "ai_status": active_status,
        "gemini": gemini_status
    }

@app.get("/api/gemini/status")
def get_gemini_status():
    return gemini_service.get_status()

@app.get("/api/ai/status")
def get_active_ai_status():
    provider = get_ai_provider()
    return provider.get_status()

@app.post("/api/demo/reset")
def reset_demo_data(db: Session = Depends(get_db)):
    res = reset_demo_database(db)
    return res

@app.get("/api/dashboard/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    records = db.query(CanteenRecord).order_by(CanteenRecord.date.asc()).all()
    latest_rec = db.query(Recommendation).order_by(Recommendation.id.desc()).first()

    total_prep = sum(r.meals_prepared for r in records)
    total_served = sum(r.meals_served for r in records)
    total_wasted = sum(r.meals_wasted for r in records)
    avg_waste_pct = (total_wasted / total_prep * 100) if total_prep > 0 else 0.0

    exp_attendance = latest_rec.expected_attendance if latest_rec else None
    rec_prep = latest_rec.recommended_preparation if latest_rec else None
    est_consumption = latest_rec.estimated_consumption if latest_rec else None
    exp_surplus = latest_rec.expected_surplus if latest_rec else None

    recent_records = db.query(CanteenRecord).order_by(CanteenRecord.date.desc()).limit(10).all()
    recent_formatted = [
        {
            "id": r.id,
            "date": r.date,
            "day_of_week": r.day_of_week,
            "attendance": r.attendance,
            "meals_prepared": r.meals_prepared,
            "meals_served": r.meals_served,
            "meals_wasted": r.meals_wasted,
            "waste_pct": round((r.meals_wasted / r.meals_prepared * 100), 1) if r.meals_prepared > 0 else 0,
            "menu": r.menu,
            "special_event": r.special_event
        }
        for r in recent_records
    ]

    chart_records = records[-30:] if len(records) > 30 else records
    waste_trend = [
        {"date": r.date, "day": r.day_of_week, "wasted": r.meals_wasted, "waste_pct": round((r.meals_wasted/r.meals_prepared*100), 1) if r.meals_prepared > 0 else 0}
        for r in chart_records
    ]

    prepared_vs_served = [
        {"date": r.date, "day": r.day_of_week, "prepared": r.meals_prepared, "served": r.meals_served}
        for r in chart_records
    ]

    attendance_vs_consumption = [
        {"date": r.date, "day": r.day_of_week, "attendance": r.attendance, "served": r.meals_served}
        for r in chart_records
    ]

    return {
        "cards": {
            "expected_attendance": exp_attendance,
            "recommended_preparation": rec_prep,
            "estimated_consumption": est_consumption,
            "expected_surplus": exp_surplus
        },
        "overview": {
            "total_records": len(records),
            "total_prepared": total_prep,
            "total_served": total_served,
            "total_wasted": total_wasted,
            "avg_waste_pct": round(avg_waste_pct, 2)
        },
        "charts": {
            "waste_trend": waste_trend,
            "prepared_vs_served": prepared_vs_served,
            "attendance_vs_consumption": attendance_vs_consumption
        },
        "latest_recommendation": latest_rec,
        "recent_records": recent_formatted,
        "is_demo": bool(records) and all(r.is_demo for r in records)
    }

@app.post("/api/predict")
def predict_demand(payload: PredictRequest, db: Session = Depends(get_db)):
    # 1. Deterministic Calculation Engine
    res = calculate_demand_estimate(
        db=db,
        expected_attendance=payload.expected_attendance,
        day_of_week=payload.day_of_week,
        menu=payload.menu,
        safety_buffer=payload.safety_buffer,
        special_event=payload.special_event,
        weather=payload.weather,
        manual_avg_attendance=payload.historical_avg_attendance,
        manual_avg_served=payload.historical_avg_served,
        manual_avg_waste=payload.historical_avg_waste
    )

    if res.get("status") == "insufficient_data":
        return res

    # 2. Optional natural-language explanation
    provider = get_ai_provider()
    ai_explanation = provider.analyze_demand(res)

    res["is_ai_powered"] = ai_explanation.get("is_ai_powered", False)
    res["ai_model"] = ai_explanation.get("ai_model")
    res["ai_analysis"] = ai_explanation.get("explanation")
    res["evidence"] = ai_explanation.get("evidence", [])
    res["ai_assumptions"] = ai_explanation.get("assumptions", [])
    res["ai_uncertainty"] = ai_explanation.get("uncertainty")
    res["ai_suggested_action"] = ai_explanation.get("suggested_action")
    res["ai_provider"] = ai_explanation.get("ai_provider", "gemini")

    if ai_explanation.get("status_notice"):
        res["ai_notice"] = ai_explanation["status_notice"]

    # 3. Store AI Recommendation Audit Record
    evidence_str = json.dumps(ai_explanation.get("evidence", []))
    assumptions_str = "\n".join(ai_explanation.get("assumptions", [res["assumptions"]]))

    rec_entry = Recommendation(
        date=datetime.now().strftime("%Y-%m-%d"),
        day_of_week=payload.day_of_week,
        menu=payload.menu,
        special_event=payload.special_event,
        expected_attendance=res["expected_attendance"],
        estimated_consumption=res["estimated_consumption"],
        recommended_preparation=res["recommended_preparation"],
        expected_surplus=res["expected_surplus"],
        safety_buffer=payload.safety_buffer,
        explanation=ai_explanation.get("explanation", res["explanation"]),
        assumptions=assumptions_str,
        uncertainty=ai_explanation.get("uncertainty", res["uncertainty"]),
        suggested_action=ai_explanation.get("suggested_action", res["suggested_action"]),
        evidence=evidence_str,
        waste_risk=res["waste_risk"],
        final_decision="PENDING",
        final_quantity=None
    )
    db.add(rec_entry)
    db.commit()
    db.refresh(rec_entry)

    res["recommendation_id"] = rec_entry.id
    return res

@app.post("/api/planner")
def plan_tomorrow(payload: PredictRequest, db: Session = Depends(get_db)):
    return predict_demand(payload, db)

@app.get("/api/records")
def list_records(db: Session = Depends(get_db)):
    records = db.query(CanteenRecord).order_by(CanteenRecord.date.desc()).all()
    res = []
    for r in records:
        w_pct = round((r.meals_wasted / r.meals_prepared * 100), 2) if r.meals_prepared > 0 else 0.0
        res.append({
            "id": r.id,
            "date": r.date,
            "day_of_week": r.day_of_week,
            "attendance": r.attendance,
            "meals_prepared": r.meals_prepared,
            "meals_served": r.meals_served,
            "meals_wasted": r.meals_wasted,
            "waste_percentage": w_pct,
            "menu": r.menu,
            "special_event": r.special_event,
            "is_demo": r.is_demo
        })
    return res

@app.post("/api/records")
def create_record(payload: CanteenRecordCreate, db: Session = Depends(get_db)):
    meals_wasted = payload.meals_prepared - payload.meals_served
    record = CanteenRecord(
        date=payload.date,
        day_of_week=payload.day_of_week,
        attendance=payload.attendance,
        meals_prepared=payload.meals_prepared,
        meals_served=payload.meals_served,
        meals_wasted=meals_wasted,
        menu=payload.menu,
        special_event=payload.special_event,
        is_demo=False
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record

@app.post("/api/records/import-csv")
async def import_csv_records(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not (file.filename or "").lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Upload a CSV file.")
    try:
        decoded = (await file.read()).decode("utf-8-sig")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="Save the CSV with UTF-8 encoding.") from None

    reader = csv.DictReader(io.StringIO(decoded, newline=""), strict=True)
    imported_count = 0
    errors = []
    try:
        required = {"date", "attendance", "meals_prepared", "meals_served"}
        missing = required.difference(reader.fieldnames or [])
        if missing:
            raise HTTPException(status_code=400, detail=f"Missing CSV columns: {', '.join(sorted(missing))}.")
        for row in reader:
            try:
                values = {key: value.strip() for key, value in row.items() if key and value is not None}
                if None in row:
                    raise ValueError("Unexpected extra columns. Quote menu names containing commas.")
                values.setdefault("menu", "Standard Meal")
                entry = ImportedCanteenRecord.model_validate(values)
            except ValidationError as exc:
                errors.append(f"Line {reader.line_num}: {exc.errors()[0]['msg']}")
                continue
            except ValueError as exc:
                errors.append(f"Line {reader.line_num}: {exc}")
                continue
            db.add(CanteenRecord(**entry.model_dump(), meals_wasted=entry.meals_prepared - entry.meals_served))
            imported_count += 1
    except csv.Error as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Malformed CSV near line {reader.line_num}: {exc}") from None
    db.commit()
    return {"message": f"Imported {imported_count} records.", "imported_count": imported_count, "errors": errors}

@app.get("/api/records/export-csv")
def export_csv_records(db: Session = Depends(get_db)):
    records = db.query(CanteenRecord).order_by(CanteenRecord.date.asc()).all()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["id", "date", "day_of_week", "attendance", "meals_prepared", "meals_served", "meals_wasted", "menu", "special_event", "is_demo"])
    
    for r in records:
        writer.writerow([r.id, r.date, r.day_of_week, r.attendance, r.meals_prepared, r.meals_served, r.meals_wasted, r.menu, r.special_event, r.is_demo])

    output.seek(0)
    return Response(content=output.getvalue(), media_type="text/csv", headers={"Content-Disposition": "attachment; filename=canteen_records.csv"})

@app.get("/api/waste-analysis")
def get_waste_analysis(db: Session = Depends(get_db)):
    records = db.query(CanteenRecord).order_by(CanteenRecord.date.asc()).all()
    if not records:
        return {
            "summary": {
                "total_prepared": 0,
                "total_served": 0,
                "total_wasted": 0,
                "avg_waste_pct": 0.0,
                "highest_waste_day": "N/A",
                "lowest_waste_day": "N/A"
            },
            "charts": {"waste_over_time": [], "prepared_vs_served": [], "attendance_vs_served": [], "waste_pct_over_time": []}
        }

    total_prep = sum(r.meals_prepared for r in records)
    total_served = sum(r.meals_served for r in records)
    total_wasted = sum(r.meals_wasted for r in records)
    avg_waste_pct = (total_wasted / total_prep * 100) if total_prep > 0 else 0.0

    day_groups = {}
    for r in records:
        day = r.day_of_week
        if day not in day_groups:
            day_groups[day] = []
        day_groups[day].append(r.meals_wasted)

    day_averages = {day: sum(wastes)/len(wastes) for day, wastes in day_groups.items()}
    highest_day = max(day_averages.items(), key=lambda x: x[1])[0] if day_averages else "N/A"
    lowest_day = min(day_averages.items(), key=lambda x: x[1])[0] if day_averages else "N/A"

    waste_over_time = [{"date": r.date, "wasted": r.meals_wasted, "day": r.day_of_week} for r in records]
    prepared_vs_served = [{"date": r.date, "prepared": r.meals_prepared, "served": r.meals_served} for r in records]
    attendance_vs_served = [{"date": r.date, "attendance": r.attendance, "served": r.meals_served} for r in records]
    waste_pct_over_time = [
        {"date": r.date, "waste_pct": round((r.meals_wasted/r.meals_prepared*100), 2) if r.meals_prepared > 0 else 0}
        for r in records
    ]

    return {
        "summary": {
            "total_prepared": total_prep,
            "total_served": total_served,
            "total_wasted": total_wasted,
            "avg_waste_pct": round(avg_waste_pct, 2),
            "highest_waste_day": highest_day,
            "lowest_waste_day": lowest_day
        },
        "charts": {
            "waste_over_time": waste_over_time,
            "prepared_vs_served": prepared_vs_served,
            "attendance_vs_served": attendance_vs_served,
            "waste_pct_over_time": waste_pct_over_time
        }
    }

@app.post("/api/waste-analysis/ask")
def ask_waste_analysis(payload: WasteQueryRequest, db: Session = Depends(get_db)):
    res = generate_waste_analysis_answer(db, payload.query)
    return res

@app.get("/api/reports/weekly")
def get_weekly_report(db: Session = Depends(get_db)):
    # Older imports could contain arbitrary date strings. Only calendar dates
    # can be assigned to a reporting week.
    dated_records = db.query(CanteenRecord).filter(
        func.date(CanteenRecord.date, "+0 days") == CanteenRecord.date,
        CanteenRecord.date >= "0001-01-01",
    )
    latest = dated_records.order_by(CanteenRecord.date.desc()).first()
    if latest is None:
        return {"message": "Add a dated canteen record to generate a weekly report."}
    last_date = date.fromisoformat(latest.date)
    start = last_date - timedelta(days=last_date.weekday())
    end = date.fromordinal(min(start.toordinal() + 6, date.max.toordinal()))
    records = dated_records.filter(CanteenRecord.date.between(start.isoformat(), end.isoformat())).all()
    summary = build_records_summary(records)

    summary_payload = {
        "metrics": {
            "total_prepared": summary["total_prepared"],
            "total_served": summary["total_served"],
            "total_wasted": summary["total_wasted"],
            "avg_waste_percentage": summary["avg_waste_pct"],
            "highest_waste_day": summary["highest_waste_day"],
            "lowest_waste_day": summary["lowest_waste_day"]
        },
        "total_records": summary["total_records"],
        "day_breakdown": summary["day_breakdown"]
    }

    provider = get_ai_provider()
    report = provider.generate_weekly_report(summary_payload)
    return {
        **report,
        "period_start": start,
        "period_end": end,
        "record_count": len(records),
        "demo_record_count": sum(bool(r.is_demo) for r in records),
    }

@app.get("/api/recommendations")
def get_recommendations(db: Session = Depends(get_db)):
    recs = db.query(Recommendation).order_by(Recommendation.id.desc()).all()
    return recs

@app.post("/api/recommendations/{id}/decision")
def submit_human_decision(id: int, payload: DecisionRequest, db: Session = Depends(get_db)):
    recommendation = db.query(Recommendation).filter(Recommendation.id == id)
    quantity = payload.final_quantity if payload.decision == "MODIFY" else None
    if payload.decision == "ACCEPT":
        quantity = Recommendation.recommended_preparation
    updated = recommendation.update({
        Recommendation.final_decision: payload.decision,
        Recommendation.final_quantity: quantity,
        Recommendation.rejection_reason: payload.rejection_reason if payload.decision == "REJECT" else None,
    }, synchronize_session=False)
    if not updated:
        raise HTTPException(status_code=404, detail="Recommendation record not found")
    db.commit()
    rec = recommendation.one()
    return {
        "message": f"Recommendation #{id} decision updated to {payload.decision}.",
        "recommendation": rec
    }
