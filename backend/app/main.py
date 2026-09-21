import io
import csv
import json
from datetime import datetime
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db
from app.models import User, CanteenRecord, Recommendation
from app.schemas import (
    CanteenRecordCreate,
    CanteenRecordResponse,
    PredictRequest,
    DecisionRequest,
    WasteQueryRequest,
    ChatRequest
)
from app.estimator import calculate_demand_estimate
from app import granite_service
from app.gemini_service import gemini_service
from app.ai_provider import get_ai_provider
from app.ai_engine import generate_waste_analysis_answer, process_assistant_chat, build_records_summary
from app.seed import seed_database, reset_demo_database

# Create DB tables and seed initial demo data
seed_database()

app = FastAPI(
    title="FoodWise AI Backend API",
    description="Smarter Food Planning. Less Waste. - Powered by Multi-Provider AI Architecture",
    version="2.1.0"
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
    granite_status = granite_service.get_granite_health()
    gemini_status = gemini_service.get_status()
    return {
        "status": "ok",
        "app": "FoodWise AI",
        "version": "2.1.0",
        "active_provider": active_status.get("provider", "gemini"),
        "ai_status": active_status,
        "ibm_granite": granite_status,
        "gemini": gemini_status
    }

@app.get("/api/granite/status")
def get_granite_status():
    return granite_service.get_granite_health()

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

    exp_attendance = latest_rec.expected_attendance if latest_rec else 900
    rec_prep = latest_rec.recommended_preparation if latest_rec else 850
    est_consumption = latest_rec.estimated_consumption if latest_rec else 810
    exp_surplus = latest_rec.expected_surplus if latest_rec else 40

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

    provider = get_ai_provider()
    active_ai_status = provider.get_status()
    granite_health = granite_service.get_granite_health()
    gemini_health = gemini_service.get_status()

    waste_suggestions = [
        "Implement 80/20 progressive batch cooking: prepare 80% for initial service opening and monitor headcounts.",
        "Track day-of-week consumption rates specifically to align safety buffers dynamically.",
        "Utilize accurate morning student check-in estimates to prevent over-preparation.",
        "Donate unserved, temperature-controlled surplus meals to verified student food recovery drives."
    ]

    provider_name = active_ai_status.get("provider", "gemini").capitalize()
    model_name = active_ai_status.get("model") or "Deterministic Engine"

    return {
        "header": {
            "title": "FOODWISE AI",
            "subtitle": f"Smarter Food Planning. Less Waste. - Powered by {provider_name} ({model_name})",
            "notice": "AI-generated recommendation. Final preparation decision remains with the canteen manager."
        },
        "ai_status": active_ai_status,
        "granite_status": granite_health,
        "gemini_status": gemini_health,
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
        "waste_suggestions": waste_suggestions,
        "is_demo": True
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

    # 2. AI Explanation Layer (Gemini, Granite, or Fallback depending on AI_PROVIDER)
    provider = get_ai_provider()
    ai_explanation = provider.analyze_demand(res)

    res["is_granite_powered"] = ai_explanation.get("is_ai_powered", False) or ai_explanation.get("is_granite_powered", False)
    res["granite_model"] = ai_explanation.get("ai_model") or ai_explanation.get("granite_model")
    res["granite_analysis"] = ai_explanation.get("explanation")
    res["evidence"] = ai_explanation.get("evidence", [])
    res["granite_assumptions"] = ai_explanation.get("assumptions", [])
    res["granite_uncertainty"] = ai_explanation.get("uncertainty")
    res["granite_suggested_action"] = ai_explanation.get("suggested_action")
    res["ai_provider"] = ai_explanation.get("ai_provider", "gemini")

    if ai_explanation.get("status_notice"):
        res["granite_notice"] = ai_explanation["status_notice"]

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
        is_granite_powered=ai_explanation.get("is_ai_powered", False),
        granite_model=ai_explanation.get("ai_model") or ai_explanation.get("granite_model"),
        waste_risk=res["waste_risk"],
        final_decision="PENDING",
        final_quantity=res["recommended_preparation"]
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
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Uploaded file must be a CSV file.")
    
    content = await file.read()
    try:
        decoded = content.decode("utf-8")
        reader = csv.DictReader(io.StringIO(decoded))
        imported_count = 0
        errors = []
        
        for idx, row in enumerate(reader, start=1):
            try:
                date = row["date"].strip()
                day = row.get("day_of_week", "Monday").strip()
                attendance = int(row["attendance"])
                prepared = int(row["meals_prepared"])
                served = int(row["meals_served"])
                menu = row.get("menu", "Standard Meal").strip()
                special = row.get("special_event", "No").strip()

                if attendance < 0 or prepared < 0 or served < 0:
                    errors.append(f"Row {idx}: Numerical values cannot be negative.")
                    continue
                if served > prepared:
                    errors.append(f"Row {idx}: Served ({served}) exceeds Prepared ({prepared}).")
                    continue

                wasted = prepared - served
                record = CanteenRecord(
                    date=date,
                    day_of_week=day,
                    attendance=attendance,
                    meals_prepared=prepared,
                    meals_served=served,
                    meals_wasted=wasted,
                    menu=menu,
                    special_event=special,
                    is_demo=False
                )
                db.add(record)
                imported_count += 1
            except Exception as e:
                errors.append(f"Row {idx}: Invalid data format ({str(e)})")

        db.commit()
        return {
            "message": f"Successfully imported {imported_count} records.",
            "imported_count": imported_count,
            "errors": errors
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV file: {str(e)}")

@app.get("/api/records/export-csv")
def export_csv_records(db: Session = Depends(get_db)):
    records = db.query(CanteenRecord).order_by(CanteenRecord.date.asc()).all()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["id", "date", "day_of_week", "attendance", "meals_prepared", "meals_served", "meals_wasted", "menu", "special_event"])
    
    for r in records:
        writer.writerow([r.id, r.date, r.day_of_week, r.attendance, r.meals_prepared, r.meals_served, r.meals_wasted, r.menu, r.special_event])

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

@app.post("/api/assistant/chat")
def chat_assistant(payload: ChatRequest, db: Session = Depends(get_db)):
    res = process_assistant_chat(db, payload.message, [h.model_dump() for h in (payload.history or [])])
    return res

@app.get("/api/reports/weekly")
def get_weekly_report(db: Session = Depends(get_db)):
    summary = build_records_summary(db)
    if summary["total_records"] == 0:
        return {"message": "No historical records available for weekly report."}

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
    return report

@app.get("/api/recommendations")
def get_recommendations(db: Session = Depends(get_db)):
    recs = db.query(Recommendation).order_by(Recommendation.id.desc()).all()
    return recs

@app.post("/api/recommendations/{id}/decision")
def submit_human_decision(id: int, payload: DecisionRequest, db: Session = Depends(get_db)):
    rec = db.query(Recommendation).filter(Recommendation.id == id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation record not found")

    rec.final_decision = payload.decision
    if payload.decision == "MODIFY" and payload.final_quantity is not None:
        rec.final_quantity = payload.final_quantity
    elif payload.decision == "ACCEPT":
        rec.final_quantity = rec.recommended_preparation
    
    if payload.decision == "REJECT" and payload.rejection_reason:
        rec.rejection_reason = payload.rejection_reason

    db.commit()
    db.refresh(rec)
    return {
        "message": f"Recommendation #{id} decision updated to {payload.decision}.",
        "recommendation": rec
    }
