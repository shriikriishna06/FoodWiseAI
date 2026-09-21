import os
import logging
from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional

from app.gemini_service import gemini_service
from app import granite_service

logger = logging.getLogger("foodwise.ai_provider")

class AIProvider(ABC):
    @abstractmethod
    def get_status(self) -> Dict[str, Any]:
        pass

    @abstractmethod
    def analyze_demand(self, context: Dict[str, Any]) -> Dict[str, Any]:
        pass

    @abstractmethod
    def analyze_waste(self, records_summary: Dict[str, Any], query: str) -> Dict[str, Any]:
        pass

    @abstractmethod
    def chat(self, message: str, db_summary: Dict[str, Any], history: List[Dict[str, str]] = None) -> Dict[str, Any]:
        pass

    @abstractmethod
    def generate_weekly_report(self, summary_data: Dict[str, Any]) -> Dict[str, Any]:
        pass


class GeminiProvider(AIProvider):
    def get_status(self) -> Dict[str, Any]:
        return gemini_service.get_status()

    def analyze_demand(self, context: Dict[str, Any]) -> Dict[str, Any]:
        return gemini_service.analyze_demand(context)

    def analyze_waste(self, records_summary: Dict[str, Any], query: str) -> Dict[str, Any]:
        return gemini_service.analyze_waste(records_summary, query)

    def chat(self, message: str, db_summary: Dict[str, Any], history: List[Dict[str, str]] = None) -> Dict[str, Any]:
        return gemini_service.chat(message, db_summary, history)

    def generate_weekly_report(self, summary_data: Dict[str, Any]) -> Dict[str, Any]:
        return gemini_service.generate_weekly_report(summary_data)


class GraniteProvider(AIProvider):
    def get_status(self) -> Dict[str, Any]:
        st = granite_service.get_granite_health()
        st["provider"] = "granite"
        st["configured"] = bool(granite_service.IBM_API_KEY and granite_service.IBM_PROJECT_ID)
        return st

    def analyze_demand(self, context: Dict[str, Any]) -> Dict[str, Any]:
        res = granite_service.explain_demand_recommendation(context)
        res["ai_provider"] = "granite"
        res["is_ai_powered"] = res.get("is_granite_powered", False)
        res["ai_model"] = res.get("granite_model")
        return res

    def analyze_waste(self, records_summary: Dict[str, Any], query: str) -> Dict[str, Any]:
        res = granite_service.analyze_food_waste(records_summary, query)
        res["ai_provider"] = "granite"
        res["is_ai_powered"] = res.get("is_granite_powered", False)
        res["ai_model"] = res.get("granite_model")
        return res

    def chat(self, message: str, db_summary: Dict[str, Any], history: List[Dict[str, str]] = None) -> Dict[str, Any]:
        res = granite_service.process_granite_chat(message, db_summary, history)
        res["ai_provider"] = "granite"
        res["is_ai_powered"] = res.get("is_granite_powered", False)
        res["ai_model"] = res.get("granite_model")
        return res

    def generate_weekly_report(self, summary_data: Dict[str, Any]) -> Dict[str, Any]:
        res = granite_service.generate_weekly_report_granite(summary_data)
        res["ai_provider"] = "granite"
        res["is_ai_powered"] = res.get("is_granite_powered", False)
        res["ai_model"] = res.get("granite_model")
        return res


class FallbackProvider(AIProvider):
    def get_status(self) -> Dict[str, Any]:
        return {
            "provider": "fallback",
            "configured": True,
            "connected": True,
            "display_label": "Deterministic Fallback Active",
            "model": None,
            "status": "Connected",
            "status_message": "Deterministic mathematical calculation engine is active.",
            "mode": "deterministic_fallback"
        }

    def analyze_demand(self, context: Dict[str, Any]) -> Dict[str, Any]:
        day = context.get('day_of_week', 'target day')
        return {
            "is_ai_powered": False,
            "ai_provider": "fallback",
            "ai_model": None,
            "status_notice": "Deterministic fallback engine active.",
            "explanation": (
                f"Based on historical data for {day}, the meal consumption rate is {context.get('consumption_rate_pct')}%. "
                f"Multiplying by expected attendance ({context.get('expected_attendance')} students) yields an estimated consumption of {context.get('estimated_consumption')} meals. "
                f"Adding a {context.get('safety_buffer')}% safety buffer results in a recommended preparation of {context.get('recommended_preparation')} meals."
            ),
            "evidence": [
                f"Expected attendance: {context.get('expected_attendance')} students",
                f"Historical consumption rate: {context.get('consumption_rate_pct')}%",
                f"Safety buffer: {context.get('safety_buffer')}%"
            ],
            "assumptions": [
                f"Student attendance behavior remains consistent with historical {day} records.",
                f"Configurable safety buffer ({context.get('safety_buffer')}%) is an operational prototype assumption.",
                "No unannounced campus closures or severe disruptions occur."
            ],
            "uncertainty": "Actual consumption may vary due to shifts in student attendance, weather, or menu preferences.",
            "suggested_action": f"Prepare baseline target of {context.get('recommended_preparation')} meals. Review morning headcount before cooking final batch."
        }

    def analyze_waste(self, records_summary: Dict[str, Any], query: str) -> Dict[str, Any]:
        highest_day = records_summary.get("highest_waste_day", "N/A")
        lowest_day = records_summary.get("lowest_waste_day", "N/A")
        total_records = records_summary.get("total_records", 0)
        avg_waste = records_summary.get("avg_waste_pct", 0)

        answer = (
            f"**Deterministic Engine**: *Displaying grounded data analysis*\n\n"
            f"Based on {total_records} historical database records:\n"
            f"1. **Highest Waste Day**: **{highest_day}** recorded the highest average food waste.\n"
            f"2. **Lowest Waste Day**: **{lowest_day}** achieved the lowest average waste.\n"
            f"3. **Average Waste Percentage**: **{avg_waste}%** across all prepared meals.\n\n"
            f"**Data-Backed Observation**: The records show a higher prep-to-consumption gap on {highest_day}s."
        )
        return {
            "answer": answer,
            "data_summary": f"Analyzed {total_records} records",
            "is_ai_powered": False,
            "ai_provider": "fallback",
            "ai_model": None
        }

    def chat(self, message: str, db_summary: Dict[str, Any], history: List[Dict[str, str]] = None) -> Dict[str, Any]:
        total_records = db_summary.get("total_records", 0)
        avg_waste = db_summary.get("avg_waste_pct", 0.0)
        highest_day = db_summary.get("highest_waste_day", "Thursday")
        lowest_day = db_summary.get("lowest_waste_day", "Saturday")

        reply = (
            f"Based on {total_records} recorded canteen operating days:\n\n"
            f"• **Highest Waste Day**: **{highest_day}**\n"
            f"• **Lowest Waste Day**: **{lowest_day}**\n"
            f"• **Average Waste Percentage**: **{avg_waste}%**\n\n"
            f"*(Note: Deterministic calculation engine active.)*"
        )
        return {
            "reply": reply,
            "is_ai_powered": False,
            "ai_provider": "fallback",
            "ai_model": None,
            "rag_used": False
        }

    def generate_weekly_report(self, summary_data: Dict[str, Any]) -> Dict[str, Any]:
        metrics = summary_data.get("metrics", {})
        content = (
            f"### WEEKLY SUMMARY\n"
            f"During this operational period, a total of **{metrics.get('total_prepared', 0):,}** meals were prepared, "
            f"**{metrics.get('total_served', 0):,}** meals were consumed, and **{metrics.get('total_wasted', 0):,}** meals were wasted "
            f"({metrics.get('avg_waste_percentage', 0)}% waste rate).\n\n"
            f"### KEY OBSERVATIONS\n"
            f"- **Highest Waste Day**: {metrics.get('highest_waste_day', 'N/A')}\n"
            f"- **Lowest Waste Day**: {metrics.get('lowest_waste_day', 'N/A')}\n\n"
            f"### RECOMMENDATIONS\n"
            f"1. Use the Food Demand Predictor for daily preparation targets.\n"
            f"2. Implement progressive batch cooking for lunch service."
        )
        return {
            "title": "WEEKLY FOOD WASTE & DEMAND REPORT",
            "subtitle": "Deterministic Baseline Report",
            "is_ai_powered": False,
            "ai_provider": "fallback",
            "ai_model": None,
            "content": content,
            "metrics": metrics
        }


def get_ai_provider() -> AIProvider:
    provider_setting = os.getenv("AI_PROVIDER", "gemini").strip().lower()

    if provider_setting == "granite":
        return GraniteProvider()
    elif provider_setting == "fallback":
        return FallbackProvider()
    else:
        # Default: gemini
        return GeminiProvider()
