import os
import json
import logging
import requests
from typing import Dict, Any, List, Optional
from dotenv import load_dotenv
from app.rag_knowledge import search_knowledge_base

load_dotenv()

logger = logging.getLogger("foodwise.granite")

# IBM Watsonx & Granite Environment Variables Configuration
IBM_API_KEY = (
    os.getenv("IBM_API_KEY") or os.getenv("WATSONX_APIKEY") or os.getenv("IBM_CLOUD_APIKEY") or ""
).strip()

IBM_PROJECT_ID = (
    os.getenv("IBM_PROJECT_ID") or os.getenv("WATSONX_PROJECT_ID") or ""
).strip()

IBM_URL = (
    os.getenv("IBM_URL") or os.getenv("IBM_ENDPOINT") or os.getenv("WATSONX_URL") or "https://us-south.ml.cloud.ibm.com"
).strip()

GRANITE_MODEL = (
    os.getenv("GRANITE_MODEL_ID") or os.getenv("GRANITE_MODEL") or "ibm/granite-3-8b-instruct"
).strip()

# Mandated Centralized IBM Granite System Prompt
GRANITE_SYSTEM_PROMPT = (
    "You are FoodWise AI, an AI-powered sustainability decision-support assistant for college canteens.\n\n"
    "Your purpose is to help canteen managers understand food-consumption patterns, analyze food waste, "
    "explain demand estimates, and provide practical sustainability recommendations.\n\n"
    "Use only the information provided.\n\n"
    "Never invent missing information.\n\n"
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

_cached_iam_token: Optional[str] = None


def get_iam_token() -> Optional[str]:
    """
    Acquires an IAM bearer token from IBM Cloud IAM endpoint using IBM_API_KEY.
    """
    global _cached_iam_token
    if not IBM_API_KEY:
        return None

    try:
        url = "https://iam.cloud.ibm.com/identity/token"
        headers = {"Content-Type": "application/x-www-form-urlencoded"}
        data = f"grant_type=urn:ibm:params:oauth:grant-type:apikey&apikey={IBM_API_KEY}"

        response = requests.post(url, headers=headers, data=data, timeout=8)
        if response.status_code == 200:
            token_json = response.json()
            _cached_iam_token = token_json.get("access_token")
            return _cached_iam_token
        else:
            logger.warning(f"IAM Token Generation failed with status code {response.status_code}: {response.text}")
            return None
    except Exception as e:
        logger.error(f"Error requesting IAM Token from IBM Cloud: {e}")
        return None


def get_granite_health() -> Dict[str, Any]:
    """
    Real IBM Granite Health Check.
    Verifies 6 critical connectivity criteria:
    1. IBM credentials exist.
    2. IAM authentication succeeds.
    3. Real Granite generation request can be sent.
    4. IBM returns HTTP 200 response.
    5. Response contains usable generated text.
    6. Configured model is actually usable.

    Statuses:
    - connected: "IBM GRANITE ● Connected"
    - error: "IBM GRANITE ● Configuration/API Error"
    - not_configured: "IBM GRANITE ● Not Configured"
    - unavailable: "IBM GRANITE ● Unavailable"
    """
    if not IBM_API_KEY or not IBM_PROJECT_ID:
        return {
            "status": "not_configured",
            "connected": False,
            "display_label": "IBM GRANITE ● Not Configured",
            "model": GRANITE_MODEL,
            "provider": "IBM watsonx.ai",
            "url": IBM_URL,
            "status_message": "IBM Granite credentials (IBM_API_KEY, IBM_PROJECT_ID) are missing or unconfigured.",
            "mode": "deterministic_fallback"
        }

    token = get_iam_token()
    if not token:
        return {
            "status": "error",
            "connected": False,
            "display_label": "IBM GRANITE ● Configuration/API Error",
            "model": GRANITE_MODEL,
            "provider": "IBM watsonx.ai",
            "url": IBM_URL,
            "status_message": "IBM Cloud IAM authentication failed. Check IBM_API_KEY.",
            "mode": "deterministic_fallback"
        }

    # Perform real Granite generation test
    try:
        api_url = f"{IBM_URL.rstrip('/')}/ml/v1/text/generation?version=2023-05-29"
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "Accept": "application/json"
        }

        test_payload = {
            "input": "<|system|>\nRespond with OK.\n<|user|>\nTest connection.\n<|assistant|>\n",
            "parameters": {
                "decoding_method": "greedy",
                "max_new_tokens": 10,
                "min_new_tokens": 1
            },
            "model_id": GRANITE_MODEL,
            "project_id": IBM_PROJECT_ID
        }

        resp = requests.post(api_url, headers=headers, json=test_payload, timeout=10)
        if resp.status_code == 200:
            res_data = resp.json()
            results = res_data.get("results", [])
            if results and "generated_text" in results[0] and len(results[0]["generated_text"].strip()) > 0:
                return {
                    "status": "connected",
                    "connected": True,
                    "display_label": "IBM GRANITE ● Connected",
                    "model": GRANITE_MODEL,
                    "provider": "IBM watsonx.ai",
                    "url": IBM_URL,
                    "status_message": f"IBM Granite model ({GRANITE_MODEL}) is connected and verified operational.",
                    "mode": "real_granite_ai"
                }
            else:
                return {
                    "status": "error",
                    "connected": False,
                    "display_label": "IBM GRANITE ● Configuration/API Error",
                    "model": GRANITE_MODEL,
                    "provider": "IBM watsonx.ai",
                    "url": IBM_URL,
                    "status_message": "IBM Granite returned an empty or unparseable generation response.",
                    "mode": "deterministic_fallback"
                }
        else:
            return {
                "status": "error",
                "connected": False,
                "display_label": "IBM GRANITE ● Configuration/API Error",
                "model": GRANITE_MODEL,
                "provider": "IBM watsonx.ai",
                "url": IBM_URL,
                "status_message": f"IBM watsonx.ai API returned error status {resp.status_code}: {resp.text}",
                "mode": "deterministic_fallback"
            }
    except requests.exceptions.Timeout:
        return {
            "status": "unavailable",
            "connected": False,
            "display_label": "IBM GRANITE ● Unavailable",
            "model": GRANITE_MODEL,
            "provider": "IBM watsonx.ai",
            "url": IBM_URL,
            "status_message": "IBM Granite service request timed out.",
            "mode": "deterministic_fallback"
        }
    except Exception as e:
        return {
            "status": "unavailable",
            "connected": False,
            "display_label": "IBM GRANITE ● Unavailable",
            "model": GRANITE_MODEL,
            "provider": "IBM watsonx.ai",
            "url": IBM_URL,
            "status_message": f"Failed to contact IBM Granite service: {str(e)}",
            "mode": "deterministic_fallback"
        }


def call_granite_api(prompt: str, system_prompt: str = GRANITE_SYSTEM_PROMPT, max_tokens: int = 800) -> Optional[str]:
    """
    Executes a real generation request to IBM Granite model via IBM Watsonx REST API.
    """
    if not IBM_API_KEY or not IBM_PROJECT_ID:
        return None

    token = get_iam_token()
    if not token:
        return None

    api_url = f"{IBM_URL.rstrip('/')}/ml/v1/text/generation?version=2023-05-29"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
        "Accept": "application/json"
    }

    full_input = f"<|system|>\n{system_prompt}\n<|user|>\n{prompt}\n<|assistant|>\n"

    payload = {
        "input": full_input,
        "parameters": {
            "decoding_method": "greedy",
            "max_new_tokens": max_tokens,
            "min_new_tokens": 10,
            "repetition_penalty": 1.05
        },
        "model_id": GRANITE_MODEL,
        "project_id": IBM_PROJECT_ID
    }

    try:
        resp = requests.post(api_url, headers=headers, json=payload, timeout=15)
        if resp.status_code == 200:
            res_data = resp.json()
            results = res_data.get("results", [])
            if results and "generated_text" in results[0]:
                return results[0]["generated_text"].strip()
        logger.warning(f"IBM Granite API call returned status {resp.status_code}: {resp.text}")
        return None
    except Exception as e:
        logger.error(f"Failed to communicate with IBM Granite API: {e}")
        return None


def explain_demand_recommendation(context: Dict[str, Any]) -> Dict[str, Any]:
    """
    Sends structured demand calculation context to IBM Granite for explanation and analysis.
    Validates JSON output and safely falls back if Granite is unavailable.
    """
    prompt = (
        f"Provide a natural-language demand explanation based on the following canteen operational calculation:\n\n"
        f"STRUCTURED CONTEXT:\n"
        f"{json.dumps(context, indent=2)}\n\n"
        f"Requirement:\n"
        f"Return ONLY a JSON object with keys:\n"
        f"\"recommendation\": string,\n"
        f"\"reasoning\": string,\n"
        f"\"evidence\": list of strings,\n"
        f"\"assumptions\": list of strings,\n"
        f"\"uncertainty\": string,\n"
        f"\"suggested_action\": string\n\n"
        f"Do not invent facts. Ground reasoning strictly in the provided numerical context."
    )

    granite_output = call_granite_api(prompt, max_tokens=750)

    if granite_output:
        try:
            cleaned = granite_output
            if "```json" in cleaned:
                cleaned = cleaned.split("```json")[1].split("```")[0].strip()
            elif "```" in cleaned:
                cleaned = cleaned.split("```")[1].split("```")[0].strip()

            parsed = json.loads(cleaned)
            return {
                "is_granite_powered": True,
                "granite_model": GRANITE_MODEL,
                "explanation": parsed.get("reasoning", parsed.get("recommendation", granite_output)),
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
            logger.warning(f"Could not parse JSON from Granite output, using text recovery: {err}")
            return {
                "is_granite_powered": True,
                "granite_model": GRANITE_MODEL,
                "explanation": granite_output,
                "evidence": [f"Expected attendance: {context.get('expected_attendance')}", f"Rate: {context.get('consumption_rate_pct')}%"],
                "assumptions": [f"Historical rate holds for {context.get('day_of_week')}"],
                "uncertainty": "Actual demand may differ from estimates due to turnout fluctuations.",
                "suggested_action": f"Use baseline target of {context.get('recommended_preparation')} meals with batch cooking."
            }

    # Deterministic fallback when Granite is unavailable
    return {
        "is_granite_powered": False,
        "granite_model": None,
        "status_notice": "IBM Granite is currently unavailable. The numerical estimate is still available using the deterministic calculation engine.",
        "explanation": (
            f"Based on historical data for {context.get('day_of_week')}, the historical meal consumption rate is {context.get('consumption_rate_pct')}%. "
            f"Multiplying by expected attendance ({context.get('expected_attendance')} students) yields an estimated consumption of {context.get('estimated_consumption')} meals. "
            f"Adding a {context.get('safety_buffer')}% safety buffer results in a recommended preparation of {context.get('recommended_preparation')} meals."
        ),
        "evidence": [
            f"Expected attendance: {context.get('expected_attendance')} students",
            f"Historical consumption rate: {context.get('consumption_rate_pct')}%",
            f"Safety buffer: {context.get('safety_buffer')}%"
        ],
        "assumptions": [
            f"Student attendance behavior remains consistent with historical {context.get('day_of_week')} records.",
            f"Configurable safety buffer ({context.get('safety_buffer')}%) is an operational prototype assumption.",
            "No unannounced campus closures or severe disruptions occur."
        ],
        "uncertainty": "Actual consumption may vary due to shifts in student attendance, weather, or menu preferences.",
        "suggested_action": f"Prepare baseline target of {context.get('recommended_preparation')} meals. Review morning headcount before cooking final batch."
    }


def analyze_food_waste(records_summary: Dict[str, Any], query: str) -> Dict[str, Any]:
    """
    Queries IBM Granite to analyze food waste records grounded strictly in DB stats.
    """
    prompt = (
        f"User Query: '{query}'\n\n"
        f"STRUCTURED CANTEEN DATABASE RECORDS SUMMARY:\n"
        f"{json.dumps(records_summary, indent=2)}\n\n"
        f"Instruction: Analyze the database records to answer the query. Do NOT invent missing facts or unverified root causes."
    )

    granite_output = call_granite_api(prompt, max_tokens=650)

    if granite_output:
        return {
            "answer": granite_output,
            "data_summary": f"Analyzed {records_summary.get('total_records', 0)} database records",
            "is_granite_powered": True,
            "granite_model": GRANITE_MODEL
        }

    # Fallback to grounded deterministic response
    highest_day = records_summary.get("highest_waste_day", "N/A")
    lowest_day = records_summary.get("lowest_waste_day", "N/A")
    total_records = records_summary.get("total_records", 0)
    avg_waste = records_summary.get("avg_waste_pct", 0)

    fallback_answer = (
        f"**IBM Granite Status**: *Service Unavailable (Displaying grounded data analysis)*\n\n"
        f"Based on {total_records} historical database records:\n"
        f"1. **Highest Waste Day**: **{highest_day}** recorded the highest average food waste.\n"
        f"2. **Lowest Waste Day**: **{lowest_day}** achieved the lowest average waste.\n"
        f"3. **Average Waste Percentage**: **{avg_waste}%** across all prepared meals.\n\n"
        f"**Data-Backed Observation**: The records show a higher prep-to-consumption gap on {highest_day}s. "
        f"Qualitative reasons (such as student taste preferences) require additional survey logs to verify with certainty."
    )
    return {
        "answer": fallback_answer,
        "data_summary": f"Analyzed {total_records} records",
        "is_granite_powered": False,
        "granite_model": None
    }


def generate_weekly_report_granite(summary_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Uses IBM Granite to generate an executive weekly food waste report.
    """
    prompt = (
        f"Generate a Weekly Food Waste & Demand Summary Report based on the following structured data:\n\n"
        f"{json.dumps(summary_data, indent=2)}\n\n"
        f"Provide structured sections: WEEKLY SUMMARY, KEY OBSERVATIONS, POSSIBLE PATTERNS, LIMITATIONS, RECOMMENDATIONS, UNCERTAINTY."
    )

    granite_output = call_granite_api(prompt, max_tokens=900)

    if granite_output:
        return {
            "title": "WEEKLY FOOD WASTE & DEMAND REPORT",
            "subtitle": f"Powered by IBM Granite ({GRANITE_MODEL})",
            "is_granite_powered": True,
            "granite_model": GRANITE_MODEL,
            "content": granite_output,
            "metrics": summary_data.get("metrics", {})
        }

    # Fallback weekly report
    metrics = summary_data.get("metrics", {})
    fallback_content = (
        f"### WEEKLY SUMMARY\n"
        f"During this operational period, a total of **{metrics.get('total_prepared', 0):,}** meals were prepared, "
        f"**{metrics.get('total_served', 0):,}** meals were consumed, and **{metrics.get('total_wasted', 0):,}** meals were wasted "
        f"({metrics.get('avg_waste_percentage', 0)}% waste rate).\n\n"
        f"### KEY OBSERVATIONS\n"
        f"- **Highest Waste Day**: {metrics.get('highest_waste_day', 'N/A')}\n"
        f"- **Lowest Waste Day**: {metrics.get('lowest_waste_day', 'N/A')}\n\n"
        f"### LIMITATIONS & UNCERTAINTY\n"
        f"Numerical records reflect kitchen production counts. Root causes of daily variance require direct student feedback integration.\n\n"
        f"### RECOMMENDATIONS\n"
        f"1. Use the Food Demand Predictor for daily preparation targets.\n"
        f"2. Implement progressive batch cooking for lunch service.\n"
        f"3. Maintain human oversight on safety buffer adjustments."
    )
    return {
        "title": "WEEKLY FOOD WASTE & DEMAND REPORT",
        "subtitle": "Deterministic Baseline Report (IBM Granite Service Currently Unavailable)",
        "is_granite_powered": False,
        "granite_model": None,
        "content": fallback_content,
        "metrics": metrics
    }


def process_granite_chat(message: str, db_summary: Dict[str, Any], history: List[Dict[str, str]] = None) -> Dict[str, Any]:
    """
    Conversational AI assistant powered by IBM Granite with RAG knowledge base retrieval.
    """
    # 1. Retrieve RAG documents for general sustainability queries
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

    granite_output = call_granite_api(prompt, max_tokens=700)

    if granite_output:
        return {
            "reply": granite_output,
            "is_granite_powered": True,
            "granite_model": GRANITE_MODEL,
            "rag_used": bool(rag_docs)
        }

    # Fallback conversational response
    fallback_reply = process_assistant_chat_fallback(message, db_summary)
    return {
        "reply": f"{fallback_reply}\n\n*(Note: IBM Granite is currently unavailable. Response generated via grounded backend calculation engine.)*",
        "is_granite_powered": False,
        "granite_model": None,
        "rag_used": bool(rag_docs)
    }


def process_assistant_chat_fallback(message: str, db_summary: Dict[str, Any]) -> str:
    msg_lower = message.lower()
    total_records = db_summary.get("total_records", 0)
    total_wasted = db_summary.get("total_wasted", 0)
    avg_waste = db_summary.get("avg_waste_pct", 0.0)
    highest_day = db_summary.get("highest_waste_day", "Thursday")
    lowest_day = db_summary.get("lowest_waste_day", "Saturday")

    if any(k in msg_lower for k in ["waste", "high", "menu", "trend", "pattern", "day", "reduce", "report", "summary"]):
        return (
            f"Based on {total_records} recorded canteen operating days:\n\n"
            f"• **Highest Waste Day**: **{highest_day}** (Highest recorded surplus meals)\n"
            f"• **Lowest Waste Day**: **{lowest_day}** (Highest consumption efficiency)\n"
            f"• **Average Waste Percentage**: **{avg_waste}%**\n"
            f"• **Total Meals Wasted**: **{total_wasted:,}**\n\n"
            f"**Recommendation**: Use the AI Demand Predictor to adjust prep targets before cooking."
        )

    if any(k in msg_lower for k in ["sdg", "sustainability", "climate", "impact"]):
        return (
            "FoodWise AI directly aligns with UN Sustainable Development Goals:\n\n"
            "• **Primary: SDG 12 (Responsible Consumption & Production)**: Target 12.3 to reduce food waste in college canteens.\n"
            "• **Secondary: SDG 13 (Climate Action)**: Reducing unconsumed food waste eliminates unnecessary greenhouse gas emissions.\n\n"
            "Final operational food preparation decisions remain with the canteen manager."
        )

    return (
        "Hello! I am **FoodWise AI**, your sustainability decision-support assistant.\n\n"
        "I help canteen managers analyze food waste, estimate daily meal demand, and identify practical waste-reduction opportunities.\n\n"
        "How can I assist you today? You can ask:\n"
        "• *'Why was food waste high this week?'*\n"
        "• *'Which day has the highest waste?'*\n"
        "• *'How much food should I prepare tomorrow?'*\n"
        "• *'Explain our SDG 12 sustainability alignment.'*"
    )
