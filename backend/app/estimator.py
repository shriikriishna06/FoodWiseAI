from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models import CanteenRecord
from app.demand_model import MIN_TRAINING_RECORDS, predict_served_meals

def calculate_demand_estimate(
    db: Session,
    expected_attendance: int,
    day_of_week: str,
    menu: str,
    safety_buffer: float = 5.0,
    special_event: str = "No",
    weather: Optional[str] = "Clear",
    manual_avg_attendance: Optional[int] = None,
    manual_avg_served: Optional[int] = None,
    manual_avg_waste: Optional[float] = None
) -> Dict[str, Any]:
    """
    Computes explainable demand prediction using canteen historical data.
    """
    records = db.query(CanteenRecord).all()
    
    has_manual_rate = manual_avg_attendance is not None and manual_avg_attendance > 0 and manual_avg_served is not None
    if not has_manual_rate and not any(record.attendance > 0 for record in records):
        return {
            "status": "insufficient_data",
            "message": "Insufficient historical data for a data-based recommendation.",
            "estimated_consumption": 0,
            "recommended_preparation": 0,
            "expected_surplus": 0,
            "safety_buffer": safety_buffer,
            "explanation": "A historical attendance count greater than zero is required to estimate demand.",
            "assumptions": "N/A",
            "uncertainty": "High uncertainty due to zero historical baseline.",
            "suggested_action": "Add historical canteen data or reset Demo Mode dataset to enable AI estimation.",
            "waste_risk": "High"
        }

    # Calculate baseline historical consumption rate
    if has_manual_rate:
        hist_avg_attendance = manual_avg_attendance
        hist_avg_served = manual_avg_served
        hist_avg_waste = manual_avg_waste if manual_avg_waste is not None else 0
        consumption_rate = hist_avg_served / hist_avg_attendance
        data_source_desc = f"provided manual inputs (Avg Attendance: {manual_avg_attendance}, Avg Served: {manual_avg_served})"
    else:
        day_records = [r for r in records if r.day_of_week.lower() == day_of_week.lower()]
        target_records = day_records if len(day_records) >= 3 and any(r.attendance > 0 for r in day_records) else records
        
        total_attendance = sum(r.attendance for r in target_records)
        total_served = sum(r.meals_served for r in target_records)
        total_wasted = sum(r.meals_wasted for r in target_records)
        
        hist_avg_attendance = total_attendance / len(target_records) if target_records else 1
        hist_avg_served = total_served / len(target_records) if target_records else 1
        hist_avg_waste = total_wasted / len(target_records) if target_records else 0
        
        consumption_rate = total_served / total_attendance
        
        scope = f"historical {day_of_week}s ({len(day_records)} records)" if target_records is day_records else f"overall {len(records)} canteen records"
        data_source_desc = f"analyzed {scope}"

    # Ensure reasonable consumption rate bounds
    consumption_rate = max(0.0, min(1.0, consumption_rate))
    consumption_rate_pct = round(consumption_rate * 100, 1)

    model_result = None
    if not has_manual_rate and len(records) >= MIN_TRAINING_RECORDS:
        model_result = predict_served_meals(
            records=records,
            expected_attendance=expected_attendance,
            day_of_week=day_of_week,
            menu=menu,
            special_event=special_event,
        )
        estimated_consumption = model_result["estimated_consumption"]
        consumption_rate = (
            estimated_consumption / expected_attendance
            if expected_attendance > 0
            else 0
        )
        consumption_rate_pct = round(consumption_rate * 100, 1)
        data_source_desc = (
            f"Random Forest model trained on {model_result['training_records']} historical records"
        )
    else:
        estimated_consumption = int(round(expected_attendance * consumption_rate))
        data_source_desc = (
            f"{data_source_desc}; using the historical-rate baseline because "
            f"fewer than {MIN_TRAINING_RECORDS} records are available"
            if not has_manual_rate
            else data_source_desc
        )

    # 3. Recommended preparation with safety buffer
    buffer_multiplier = 1.0 + (safety_buffer / 100.0)
    recommended_preparation = int(round(estimated_consumption * buffer_multiplier))

    event_note = ""
    if special_event and special_event.strip().lower() not in ["no", "none", "n/a", "false"]:
        event_note = (
            f" Special event '{special_event}' was provided as a model feature."
            if model_result
            else f" Note: Special event '{special_event}' flagged; review for possible crowd changes."
        )

    weather_note = ""
    if weather and weather.strip().lower() in ["rainy", "stormy", "heavy rain"]:
        weather_note = " Weather is not currently a prediction-model feature; review this estimate if conditions may change attendance."

    # 4. Expected surplus
    expected_surplus = recommended_preparation - estimated_consumption

    # 5. Waste risk evaluation
    avg_waste_pct = (hist_avg_waste / (hist_avg_served + hist_avg_waste) * 100) if (hist_avg_served + hist_avg_waste) > 0 else 5.0
    if expected_surplus > 60 or avg_waste_pct > 8.0:
        waste_risk = "High"
    elif expected_surplus > 30 or avg_waste_pct > 4.0:
        waste_risk = "Moderate"
    else:
        waste_risk = "Low"

    if model_result:
        model_note = (
            f" Holdout mean absolute error: {model_result['validation_mae']} meals."
        )
        if model_result["trained_on_synthetic_data"]:
            model_note += " Training records are synthetic demo data; this is not real-world validation."
        prediction_note = (
            f"2. The model predicted {estimated_consumption} meals served "
            f"({consumption_rate_pct}% of expected attendance).{model_note}\n"
        )
    else:
        prediction_note = (
            f"2. Calculated historical student meal consumption rate: "
            f"{consumption_rate_pct}% ({round(hist_avg_served)} served / "
            f"{round(hist_avg_attendance)} expected).\n"
            f"3. Applied the rate to expected attendance ({expected_attendance} students): "
            f"{expected_attendance} x {consumption_rate_pct}% = {estimated_consumption} meals.\n"
        )

    buffer_step = "3" if model_result else "4"
    surplus_step = "4" if model_result else "5"
    reasoning = (
        f"1. Analyzed {data_source_desc}.\n"
        f"{prediction_note}"
        f"{buffer_step}. Added prototype safety buffer of {safety_buffer:.1f}% ({estimated_consumption} x {buffer_multiplier:.3f} = {recommended_preparation} meals).\n"
        f"{surplus_step}. Expected surplus calculated as {recommended_preparation} - {estimated_consumption} = {expected_surplus} buffer meals.{event_note}{weather_note}"
    )

    assumptions = (
        f"- Historical meal consumption rate ({consumption_rate_pct}%) is reasonably representative of student behavior for {day_of_week}.\n"
        "- Expected student attendance input is reasonably accurate.\n"
        f"- Configurable safety buffer ({safety_buffer:.1f}%) is an operational prototype assumption, not a guaranteed scientific optimum.\n"
        "- No sudden unannounced campus closures or severe disruptions will occur during service."
    )

    uncertainty = (
        "Actual demand may differ from this estimate because student attendance, weather conditions, "
        "and individual meal consumption preferences can vary unexpectedly day to day."
    )

    suggested_action = (
        f"Use the recommended preparation quantity of {recommended_preparation} meals as a baseline estimate. "
        f"Review against real-time kitchen inventory and morning prep updates before cooking. "
        f"If headcount drops by 10am, reduce batch cooking for the final 50 meals."
    )

    return {
        "status": "success",
        "expected_attendance": expected_attendance,
        "estimated_consumption": estimated_consumption,
        "recommended_preparation": recommended_preparation,
        "expected_surplus": expected_surplus,
        "safety_buffer": safety_buffer,
        "day_of_week": day_of_week,
        "menu": menu,
        "consumption_rate_pct": consumption_rate_pct,
        "prediction_method": "random_forest" if model_result else "historical_rate",
        "prediction_model": model_result["prediction_model"] if model_result else None,
        "training_records": model_result["training_records"] if model_result else 0,
        "historical_records": len(records),
        "demo_record_count": sum(bool(record.is_demo) for record in records),
        "validation_mae": model_result["validation_mae"] if model_result else None,
        "baseline_mae": model_result["baseline_mae"] if model_result else None,
        "trained_on_synthetic_data": model_result["trained_on_synthetic_data"] if model_result else None,
        "model_reused": model_result["model_reused"] if model_result else False,
        "waste_risk": waste_risk,
        "data_used": {
            "historical_avg_attendance": round(hist_avg_attendance, 1),
            "historical_avg_served": round(hist_avg_served, 1),
            "historical_avg_waste": round(hist_avg_waste, 1),
            "consumption_rate_pct": consumption_rate_pct,
            "expected_attendance": expected_attendance,
            "day_of_week": day_of_week,
            "menu": menu,
            "special_event": special_event,
            "weather": weather
        },
        "explanation": reasoning,
        "assumptions": assumptions,
        "uncertainty": uncertainty,
        "suggested_action": suggested_action
    }
