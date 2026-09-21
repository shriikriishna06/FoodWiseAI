import json
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from app.models import CanteenRecord
from app.ai_provider import get_ai_provider

def build_records_summary(db: Session) -> Dict[str, Any]:
    """
    Constructs structured statistics from database canteen records to feed into AI Provider.
    """
    records = db.query(CanteenRecord).all()
    if not records:
        return {
            "total_records": 0,
            "total_prepared": 0,
            "total_served": 0,
            "total_wasted": 0,
            "avg_waste_pct": 0.0,
            "highest_waste_day": "N/A",
            "lowest_waste_day": "N/A",
            "day_breakdown": {},
            "menu_breakdown": {}
        }

    total_prep = sum(r.meals_prepared for r in records)
    total_served = sum(r.meals_served for r in records)
    total_wasted = sum(r.meals_wasted for r in records)
    avg_waste_pct = round((total_wasted / total_prep * 100), 2) if total_prep > 0 else 0.0

    day_stats = {}
    for r in records:
        day = r.day_of_week
        if day not in day_stats:
            day_stats[day] = {"prep": 0, "served": 0, "wasted": 0, "count": 0}
        day_stats[day]["prep"] += r.meals_prepared
        day_stats[day]["served"] += r.meals_served
        day_stats[day]["wasted"] += r.meals_wasted
        day_stats[day]["count"] += 1

    day_averages = {day: stats["wasted"] / max(1, stats["count"]) for day, stats in day_stats.items()}
    highest_day = max(day_averages.items(), key=lambda x: x[1])[0] if day_averages else "N/A"
    lowest_day = min(day_averages.items(), key=lambda x: x[1])[0] if day_averages else "N/A"

    menu_stats = {}
    for r in records:
        menu_item = r.menu
        if menu_item not in menu_stats:
            menu_stats[menu_item] = {"prep": 0, "wasted": 0, "count": 0}
        menu_stats[menu_item]["prep"] += r.meals_prepared
        menu_stats[menu_item]["wasted"] += r.meals_wasted
        menu_stats[menu_item]["count"] += 1

    return {
        "total_records": len(records),
        "total_prepared": total_prep,
        "total_served": total_served,
        "total_wasted": total_wasted,
        "avg_waste_pct": avg_waste_pct,
        "highest_waste_day": highest_day,
        "lowest_waste_day": lowest_day,
        "day_breakdown": day_stats,
        "menu_breakdown": menu_stats
    }


def generate_waste_analysis_answer(db: Session, query: str) -> Dict[str, Any]:
    """
    Answers AI waste analysis questions using active AI provider grounded in actual DB context.
    """
    summary = build_records_summary(db)
    if summary["total_records"] == 0:
        return {
            "answer": "There is not enough historical data in the system to answer this question accurately.",
            "data_summary": "0 records found.",
            "is_data_backed": False,
            "is_ai_powered": False,
            "is_granite_powered": False
        }

    provider = get_ai_provider()
    return provider.analyze_waste(summary, query)


def process_assistant_chat(db: Session, message: str, history: List[Dict[str, str]] = None) -> Dict[str, Any]:
    """
    Handles conversational AI interaction powered by active AI provider.
    """
    summary = build_records_summary(db)
    provider = get_ai_provider()
    return provider.chat(message, summary, history)
