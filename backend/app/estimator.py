import math
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.models import CanteenRecord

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
    
    if len(records) == 0 and not (manual_avg_attendance and manual_avg_served):
        return {
            "status": "insufficient_data",
            "message": "Insufficient historical data for a data-based recommendation.",
            "estimated_consumption": 0,
            "recommended_preparation": 0,
            "expected_surplus": 0,
            "safety_buffer": safety_buffer,
            "explanation": "No historical canteen records were found in the database. Please populate records or run in Demo Mode.",
            "assumptions": "N/A",
            "uncertainty": "High uncertainty due to zero historical baseline.",
            "suggested_action": "Add historical canteen data or reset Demo Mode dataset to enable AI estimation.",
            "waste_risk": "High"
        }

    # Calculate baseline historical consumption rate
    if manual_avg_attendance and manual_avg_served and manual_avg_attendance > 0:
        hist_avg_attendance = manual_avg_attendance
        hist_avg_served = manual_avg_served
        hist_avg_waste = manual_avg_waste or max(0, hist_avg_attendance - hist_avg_served)
        consumption_rate = hist_avg_served / hist_avg_attendance
        data_source_desc = f"provided manual inputs (Avg Attendance: {manual_avg_attendance}, Avg Served: {manual_avg_served})"
    else:
        day_records = [r for r in records if r.day_of_week.lower() == day_of_week.lower()]
        target_records = day_records if len(day_records) >= 3 else records
        
        total_attendance = sum(r.attendance for r in target_records)
        total_served = sum(r.meals_served for r in target_records)
        total_wasted = sum(r.meals_wasted for r in target_records)
        
        hist_avg_attendance = total_attendance / len(target_records) if target_records else 1
        hist_avg_served = total_served / len(target_records) if target_records else 1
        hist_avg_waste = total_wasted / len(target_records) if target_records else 0
        
        consumption_rate = total_served / total_attendance if total_attendance > 0 else 0.90
        
        scope = f"historical {day_of_week}s ({len(day_records)} records)" if len(day_records) >= 3 else f"overall {len(records)} canteen records"
        data_source_desc = f"analyzed {scope}"

    # Ensure reasonable consumption rate bounds
    consumption_rate = max(0.60, min(0.99, consumption_rate))
    consumption_rate_pct = round(consumption_rate * 100, 1)

    # 2. Estimate consumption
    estimated_consumption = int(round(expected_attendance * consumption_rate))

    # 3. Recommended preparation with safety buffer
    buffer_multiplier = 1.0 + (safety_buffer / 100.0)
    recommended_preparation = int(round(estimated_consumption * buffer_multiplier))

    event_note = ""
    if special_event and special_event.strip().lower() not in ["no", "none", "n/a", "false"]:
        event_note = f" Note: Special event '{special_event}' flagged; factor in potential crowd spikes."

    weather_note = ""
    if weather and weather.strip().lower() in ["rainy", "stormy", "heavy rain"]:
        weather_note = " Rainy weather may increase on-campus canteen lunch attendance."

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

    reasoning = (
        f"1. Analyzed {data_source_desc}.\n"
        f"2. Calculated historical student meal consumption rate: {consumption_rate_pct}% ({round(hist_avg_served)} served / {round(hist_avg_attendance)} expected).\n"
        f"3. Applied consumption rate to expected attendance ({expected_attendance} students): {expected_attendance} x {consumption_rate_pct}% = {estimated_consumption} meals.\n"
        f"4. Added prototype safety buffer of {safety_buffer:.1f}% ({estimated_consumption} x {buffer_multiplier:.3f} = {recommended_preparation} meals).\n"
        f"5. Expected surplus calculated as {recommended_preparation} - {estimated_consumption} = {expected_surplus} buffer meals.{event_note}{weather_note}"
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
