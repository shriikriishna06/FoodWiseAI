import os
import json
import logging
from typing import Dict, Any, List, Optional
from dotenv import load_dotenv
from app.rag_knowledge import search_knowledge_base

load_dotenv()

logger = logging.getLogger("foodwise.gemini")

GEMINI_API_KEY = (
    os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or ""
).strip()

GEMINI_MODEL = (
    os.getenv("GEMINI_MODEL") or "gemini-2.5-flash"
).strip()

GEMINI_SYSTEM_PROMPT = (
    "You are FoodWise AI, an AI-powered sustainability decision-support assistant for college canteens.\n\n"
    "Your purpose is to help canteen managers understand food-consumption patterns, analyze food waste, "
    "explain demand estimates, and provide practical sustainability recommendations.\n\n"
    "Use only the information provided.\n"
    "Never invent missing information or unverified statistics.\n"
    "Never recalculate or modify already-calculated numerical values.\n\n"
    "Clearly distinguish:\n"
    "- FACTS\n"
    "- ESTIMATES\n"
    "- ASSUMPTIONS\n"
    "- UNCERTAINTY\n"
    "- RECOMMENDATIONS\n\n"
    "Never claim perfect prediction.\n"
    "Never claim guaranteed waste reduction.\n"
    "Never claim guaranteed financial savings.\n"
    "Never claim guaranteed environmental savings.\n"
    "Never invent a reason for food waste.\n\n"
    "If data is insufficient, explicitly say:\n"
    "'There is not enough available data to make a reliable conclusion.'\n\n"
    "The final operational decision always belongs to the human canteen manager."
)

class GeminiService:
    def __init__(self):
        self.api_key = GEMINI_API_KEY
        self.model_id = GEMINI_MODEL
        self._client = None

    def is_configured(self) -> bool:
        return bool(self.api_key)

    def _get_client(self):
        if not self.api_key:
            return None
        if self._client is None:
            try:
                from google import genai
                self._client = genai.Client(api_key=self.api_key)
            except Exception as e:
                logger.error(f"Failed to initialize google-genai Client: {e}")
                return None
        return self._client

    def get_status(self) -> Dict[str, Any]:
        if not self.is_configured():
            return {
                "provider": "gemini",
                "configured": False,
                "connected": False,
                "display_label": "GEMINI ● Not Configured",
                "model": self.model_id,
                "status": "Not Configured",
                "status_message": "GEMINI_API_KEY is missing from environment variables.",
                "mode": "deterministic_fallback"
            }

        client = self._get_client()
        if not client:
            return {
                "provider": "gemini",
                "configured": True,
                "connected": False,
                "display_label": "GEMINI ● Configuration Error",
                "model": self.model_id,
                "status": "Error",
                "status_message": "Failed to initialize Gemini GenAI client library.",
                "mode": "deterministic_fallback"
            }

        try:
            from google.genai import types
            response = client.models.generate_content(
                model=self.model_id,
                contents="Respond with OK.",
                config=types.GenerateContentConfig(
                    max_output_tokens=10,
                    temperature=0.0
                )
            )
            if response and response.text and len(response.text.strip()) > 0:
                return {
                    "provider": "gemini",
                    "configured": True,
                    "connected": True,
                    "display_label": "GEMINI ● Connected",
                    "model": self.model_id,
                    "status": "Connected",
                    "status_message": f"Google Gemini model ({self.model_id}) is connected and verified operational.",
                    "mode": "real_gemini_ai"
                }
            else:
                return {
                    "provider": "gemini",
                    "configured": True,
                    "connected": False,
                    "display_label": "GEMINI ● Error",
                    "model": self.model_id,
                    "status": "Error",
                    "status_message": "Gemini API returned an empty generation response.",
                    "mode": "deterministic_fallback"
                }
        except Exception as e:
            logger.warning(f"Gemini generation test failed: {e}")
            return {
                "provider": "gemini",
                "configured": True,
                "connected": False,
                "display_label": "GEMINI ● Unavailable",
                "model": self.model_id,
                "status": "Unavailable",
                "status_message": f"Gemini API request failed: {str(e)}",
                "mode": "deterministic_fallback"
            }

    def generate(self, prompt: str, system_prompt: str = GEMINI_SYSTEM_PROMPT, max_tokens: int = 800) -> Optional[str]:
        if not self.is_configured():
            return None

        client = self._get_client()
        if not client:
            return None

        try:
            from google.genai import types
            response = client.models.generate_content(
                model=self.model_id,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_prompt,
                    max_output_tokens=max_tokens,
                    temperature=0.2
                )
            )
            if response and response.text:
                return response.text.strip()
            return None
        except Exception as e:
            logger.error(f"Gemini API generation error: {e}")
            return None

    def analyze_demand(self, context: Dict[str, Any]) -> Dict[str, Any]:
        prompt = (
            f"Explain the following already-calculated food preparation recommendation context:\n\n"
            f"STRUCTURED CONTEXT:\n"
            f"{json.dumps(context, indent=2)}\n\n"
            f"Do NOT change or recalculate any numerical values.\n"
            f"Return ONLY a JSON object with keys:\n"
            f"\"recommendation\": string,\n"
            f"\"reasoning\": string,\n"
            f"\"evidence\": list of strings,\n"
            f"\"assumptions\": list of strings,\n"
            f"\"uncertainty\": string,\n"
            f"\"suggested_action\": string\n\n"
            f"Clearly state that the final decision belongs to the human canteen manager."
        )

        output = self.generate(prompt, max_tokens=750)
        if output:
            try:
                cleaned = output
                if "```json" in cleaned:
                    cleaned = cleaned.split("```json")[1].split("```")[0].strip()
                elif "```" in cleaned:
                    cleaned = cleaned.split("```")[1].split("```")[0].strip()

                parsed = json.loads(cleaned)
                return {
                    "is_ai_powered": True,
                    "ai_provider": "gemini",
                    "ai_model": self.model_id,
                    "explanation": parsed.get("reasoning", parsed.get("recommendation", output)),
                    "evidence": parsed.get("evidence", [
                        f"Expected attendance: {context.get('expected_attendance')}",
                        f"Consumption rate: {context.get('consumption_rate_pct')}%"
                    ]),
                    "assumptions": parsed.get("assumptions", [
                        f"Historical consumption rate holds for {context.get('day_of_week')}",
                        f"Safety buffer of {context.get('safety_buffer')}% is an operational prototype assumption"
                    ]),
                    "uncertainty": parsed.get("uncertainty", "Actual student attendance may vary due to unscheduled campus events or weather."),
                    "suggested_action": parsed.get("suggested_action", f"Prepare baseline target of {context.get('recommended_preparation')} meals using progressive batch cooking.")
                }
            except Exception as err:
                logger.warning(f"JSON parsing error from Gemini output: {err}")
                return {
                    "is_ai_powered": True,
                    "ai_provider": "gemini",
                    "ai_model": self.model_id,
                    "explanation": output,
                    "evidence": [f"Expected attendance: {context.get('expected_attendance')}", f"Rate: {context.get('consumption_rate_pct')}%"],
                    "assumptions": [f"Historical rate holds for {context.get('day_of_week')}"],
                    "uncertainty": "Actual demand may differ from estimates due to turnout fluctuations.",
                    "suggested_action": f"Use baseline target of {context.get('recommended_preparation')} meals with batch cooking."
                }

        # Fallback response
        day = context.get('day_of_week', 'target day')
        return {
            "is_ai_powered": False,
            "ai_provider": "fallback",
            "ai_model": None,
            "status_notice": "Google Gemini API is currently unavailable. Displaying deterministic engine calculation.",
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
        prompt = (
            f"User Query: '{query}'\n\n"
            f"STRUCTURED CANTEEN DATABASE RECORDS SUMMARY:\n"
            f"{json.dumps(records_summary, indent=2)}\n\n"
            f"Instruction: Analyze the database records to answer the query. Do NOT invent missing facts or unverified root causes. If information is missing, explicitly state so."
        )

        output = self.generate(prompt, max_tokens=650)
        if output:
            return {
                "answer": output,
                "data_summary": f"Analyzed {records_summary.get('total_records', 0)} database records",
                "is_ai_powered": True,
                "ai_provider": "gemini",
                "ai_model": self.model_id
            }

        highest_day = records_summary.get("highest_waste_day", "N/A")
        lowest_day = records_summary.get("lowest_waste_day", "N/A")
        total_records = records_summary.get("total_records", 0)
        avg_waste = records_summary.get("avg_waste_pct", 0)

        fallback_answer = (
            f"**Google Gemini Status**: *Service Unavailable (Displaying grounded data analysis)*\n\n"
            f"Based on {total_records} historical database records:\n"
            f"1. **Highest Waste Day**: **{highest_day}** recorded the highest average food waste.\n"
            f"2. **Lowest Waste Day**: **{lowest_day}** achieved the lowest average waste.\n"
            f"3. **Average Waste Percentage**: **{avg_waste}%** across all prepared meals.\n\n"
            f"**Data-Backed Observation**: The records show a higher prep-to-consumption gap on {highest_day}s."
        )
        return {
            "answer": fallback_answer,
            "data_summary": f"Analyzed {total_records} records",
            "is_ai_powered": False,
            "ai_provider": "fallback",
            "ai_model": None
        }

    def chat(self, message: str, db_summary: Dict[str, Any], history: List[Dict[str, str]] = None) -> Dict[str, Any]:
        rag_docs = search_knowledge_base(message, top_k=2)
        rag_context_str = ""
        if rag_docs:
            rag_context_str = "\n\nRETRIEVED KNOWLEDGE BASE DOCUMENTS (RAG):\n" + "\n".join(
                [f"- [{d['title']}]: {d['content']}" for d in rag_docs]
            )

        prompt = (
            f"User Message: '{message}'\n\n"
            f"STRUCTURED CANTEEN DATABASE CONTEXT:\n"
            f"{json.dumps(db_summary, indent=2)}"
            f"{rag_context_str}\n\n"
            f"Respond helpfully as FoodWise AI. Ground data answers strictly in the provided database context and knowledge base."
        )

        output = self.generate(prompt, max_tokens=700)
        if output:
            return {
                "reply": output,
                "is_ai_powered": True,
                "ai_provider": "gemini",
                "ai_model": self.model_id,
                "rag_used": bool(rag_docs)
            }

        total_records = db_summary.get("total_records", 0)
        avg_waste = db_summary.get("avg_waste_pct", 0.0)
        highest_day = db_summary.get("highest_waste_day", "Thursday")
        lowest_day = db_summary.get("lowest_waste_day", "Saturday")

        fallback_reply = (
            f"Based on {total_records} recorded canteen operating days:\n\n"
            f"• **Highest Waste Day**: **{highest_day}**\n"
            f"• **Lowest Waste Day**: **{lowest_day}**\n"
            f"• **Average Waste Percentage**: **{avg_waste}%**\n\n"
            f"*(Note: Gemini API is currently unavailable. Response generated via grounded backend calculation engine.)*"
        )
        return {
            "reply": fallback_reply,
            "is_ai_powered": False,
            "ai_provider": "fallback",
            "ai_model": None,
            "rag_used": bool(rag_docs)
        }

    def generate_weekly_report(self, summary_data: Dict[str, Any]) -> Dict[str, Any]:
        prompt = (
            f"Generate an Executive Weekly Food Waste & Demand Summary Report based on the following structured data:\n\n"
            f"{json.dumps(summary_data, indent=2)}\n\n"
            f"Do NOT change or modify any of the numerical metrics.\n"
            f"Provide structured sections: WEEKLY SUMMARY, KEY OBSERVATIONS, POSSIBLE PATTERNS, LIMITATIONS, RECOMMENDATIONS, UNCERTAINTY."
        )

        output = self.generate(prompt, max_tokens=900)
        if output:
            return {
                "title": "WEEKLY FOOD WASTE & DEMAND REPORT",
                "subtitle": f"Powered by Google Gemini ({self.model_id})",
                "is_ai_powered": True,
                "ai_provider": "gemini",
                "ai_model": self.model_id,
                "content": output,
                "metrics": summary_data.get("metrics", {})
            }

        metrics = summary_data.get("metrics", {})
        fallback_content = (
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
            "subtitle": "Deterministic Baseline Report (Gemini API Currently Unavailable)",
            "is_ai_powered": False,
            "ai_provider": "fallback",
            "ai_model": None,
            "content": fallback_content,
            "metrics": metrics
        }

# Global singleton instance
gemini_service = GeminiService()
