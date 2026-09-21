# FOODWISE AI 🍲🤖
### *"Smarter Food Planning. Less Waste."*

> **1M1B AI for Sustainability Virtual Internship Project**  
> In collaboration with **IBM SkillsBuild** and **AICTE**  
> Primary SDG: **SDG 12 – Responsible Consumption and Production**  
> Secondary SDG: **SDG 13 – Climate Action**  
> Development & AI Workflow Environment: **IBM BOB**  
> Core AI Model: **IBM Granite (`ibm/granite-3-8b-instruct`)**  
> AI Platform: **IBM watsonx.ai**  

---

## 📌 Problem Statement

> *"How might we use AI to predict and reduce food wastage in college canteens so that food resources, money, and environmental impact can be managed more sustainably?"*

College canteens commonly prepare food based on rough estimated demand. Actual student attendance and meal consumption can vary significantly day to day, resulting in excess food preparation and food waste. 

**FoodWise AI** is an AI-powered decision-support system powered by **IBM Granite** models and deterministic calculation algorithms that helps college canteen managers estimate food demand, analyze historical food waste patterns, and make better food-preparation decisions. The system provides explainable recommendations while ensuring the final food-preparation decision always remains with the human canteen manager.

---

## 🎯 Target Users

* **Primary User**: **College Canteen Manager** (Daily demand planning, kitchen prep approvals, & waste reduction)
* **Secondary Users**:
  * **College Administration** (Sustainability metrics review, monthly waste reporting, & SDG auditing)
  * **Canteen Kitchen Staff** (Batch cooking schedule execution & headcount verification)
  * **Food Procurement Staff** (Ingredient purchasing optimization)

---

## 🌿 United Nations SDG Alignment

* **Primary SDG: SDG 12 – Responsible Consumption and Production**  
  Supports responsible food-resource usage by helping canteen managers estimate demand accurately and avoid unnecessary food preparation overages (Target 12.3).
* **Secondary SDG: SDG 13 – Climate Action**  
  Helps lower indirect greenhouse gas emissions produced when unconsumed food is discarded into landfills.

> *Disclaimer: FoodWise AI provides operational decision support. It does not make unsupported claims about carbon reduction, money saved, or fixed percentage waste guarantees.*

---

## 🏗️ System Architecture Diagram

```
                 USER
                   │
                   ▼
            FOODWISE AI UI (React)
                   │
                   ▼
             FASTAPI API
                   │
          ┌────────┴────────┐
          │                 │
          ▼                 ▼
       DATABASE       USER REQUEST
       (SQLite)             │
          │                 │
          └────────┬────────┘
                   │
                   ▼
          DETERMINISTIC ENGINE
                   │
                   ▼
          STRUCTURED CONTEXT
                   │
                   ▼
             IBM GRANITE
            via IBM watsonx.ai
                   │
       ┌───────────┼───────────┐
       │           │           │
       ▼           ▼           ▼
    ANALYSIS   EXPLANATION  RECOMMENDATION
       │           │           │
       └───────────┼───────────┘
                   │
                   ▼
             HUMAN REVIEW
             /    │    \
            /     │     \
       ACCEPT   MODIFY   REJECT
                   │
                   ▼
             DECISION LOG
                   │
                   ▼
             DATABASE
```

---

## 🤖 IBM BOB & IBM GRANITE ROLES

### 1. IBM BOB Role
**IBM BOB** was used as the primary development and AI workflow environment for:
* Full-stack application architecture and code structure.
* AI workflow design and prompt engineering system integration.
* Robust fallback handling between IBM Granite model generation and backend calculation engines.
* Automated testing and verification suites.

### 2. IBM Granite Role
**IBM Granite (`ibm/granite-3-8b-instruct`)** on **IBM watsonx.ai** serves as the application's natural-language intelligence layer responsible for:
* **Demand Recommendation Explanation**: Explaining calculated numbers, assumptions, and uncertainties in plain language.
* **Pattern Detection**: Interpreting historical canteen database statistics to explain day-of-week waste trends.
* **Weekly Executive Reporting**: Generating structured executive summaries, observations, and recommendations.
* **Conversational AI Assistant**: Answering manager queries grounded in canteen records and RAG sustainability documents.

### 3. IBM Granite System Prompt
IBM Granite operates under this centralized system prompt:

```text
"You are FoodWise AI, an AI-powered sustainability decision-support assistant for college canteens.

Your purpose is to help canteen managers understand food-consumption patterns, analyze food waste, explain demand estimates, and provide practical sustainability recommendations.

Use only the information provided.
Never invent missing information.

Clearly distinguish:
FACTS
ESTIMATES
ASSUMPTIONS
UNCERTAINTY
RECOMMENDATIONS

Never claim perfect prediction.
Never claim guaranteed waste reduction.
Never claim guaranteed financial savings.
Never claim guaranteed environmental savings.
Never invent a reason for food waste.

If data is insufficient, explicitly say:
'There is not enough available data to make a reliable conclusion.'

The final operational decision always belongs to the human canteen manager."
```

---

## 🔑 IBM GRANITE AUTHENTICATION & CONFIGURATION

Secrets and credentials are managed strictly via environment variables.

Copy `.env.example` to `.env` in the `backend/` directory:

```bash
# IBM Cloud IAM API Key
IBM_API_KEY=your_ibm_cloud_api_key_here

# IBM watsonx.ai Project ID
IBM_PROJECT_ID=your_watsonx_project_id_here

# IBM watsonx.ai Endpoint URL (Default: https://us-south.ml.cloud.ibm.com)
IBM_URL=https://us-south.ml.cloud.ibm.com

# IBM Granite Model Identifier
GRANITE_MODEL_ID=ibm/granite-3-8b-instruct
```

### Real Granite Health Verification Check
The `/api/granite/status` endpoint executes a 6-step health verification:
1. Verifies IBM credentials exist.
2. Authenticates with IBM Cloud IAM to obtain an access bearer token.
3. Sends an actual generation test request to IBM Granite.
4. Verifies an HTTP 200 response from IBM watsonx.ai.
5. Validates non-empty generated text output.
6. Confirms configured model usability.

**Status Displays**:
* `IBM GRANITE ● Connected` (All 6 criteria pass)
* `IBM GRANITE ● Configuration/API Error` (IAM token or generation request fails)
* `IBM GRANITE ● Not Configured` (Credentials missing from environment)
* `IBM GRANITE ● Unavailable` (Network timeout or service unreachable)

*No fake success status is ever displayed.*

---

## 🚀 Application Features

1. **Dashboard**: Centralized operations center showing:
   * **IBM Granite Status Badge**.
   * **Calculated Demand Metrics**: Expected Attendance, Recommended Preparation, Estimated Consumption, Expected Surplus.
   * **Separated UI**: `CALCULATED RESULT` vs `IBM GRANITE ANALYSIS`.
   * **4 Interactive Charts**: Waste Trend, Prepared vs Served, Attendance vs Consumption, Waste % Over Time.
   * **Human Review Actions**: `ACCEPT`, `MODIFY`, `REJECT` buttons.
2. **AI Food Demand Predictor**: Predicts meal counts using deterministic formulas, passes structured context to IBM Granite for explanation, and displays evidence, assumptions, uncertainty, and suggested actions.
3. **Plan Tomorrow**: Advance planning module for next-day menu and headcount with automated **Waste Risk** indicators (`Low`, `Moderate`, `High`).
4. **Food Waste Analysis**: Analytic suite featuring interactive charts, metrics, and **ANALYZE WITH IBM GRANITE** grounded query box.
5. **Historical Canteen Records**: Record creation with validation (`Meals Served <= Meals Prepared`), CSV Import, and CSV Export.
6. **FoodWise AI Assistant**: Conversational assistant powered by IBM Granite with **RAG Knowledge Base Retrieval** for sustainability guidance.
7. **Weekly AI Report**: Executive report generator producing printable/downloadable weekly summaries.
8. **Recommendations History**: Audit trail of past recommendations, model IDs, user choices, and final prepared quantities.
9. **Responsible AI**: Dedicated page covering **Fairness**, **Transparency**, **Ethics**, **Privacy**, and **Human Oversight**.
10. **About Project**: Problem statement, SDG alignment, IBM technologies, limitations, and future roadmap.

---

## 📐 Deterministic Calculation Formulas

To maintain reliability, basic arithmetic is executed by backend code, not delegated to the LLM:

* **Historical Consumption Rate**: `average meals served / average attendance`
* **Estimated Consumption**: `expected attendance × historical consumption rate`
* **Recommended Preparation**: `estimated consumption × (1 + safety buffer)`
* **Expected Surplus**: `recommended preparation - estimated consumption`
* **Meals Wasted**: `meals prepared - meals served`
* **Waste Percentage**: `(meals wasted / meals prepared) × 100`

> *Note: Safety Buffer defaults to 5.0% and is explicitly labeled as a "Configurable prototype assumption".*

---

## 📊 Database Schema (`SQLite`)

* `users`: `id`, `name`, `email`, `role`
* `canteen_records`: `id`, `date`, `day_of_week`, `attendance`, `meals_prepared`, `meals_served`, `meals_wasted`, `menu`, `special_event`, `is_demo`, `created_at`
* `recommendations`: `id`, `date`, `day_of_week`, `menu`, `special_event`, `expected_attendance`, `estimated_consumption`, `recommended_preparation`, `expected_surplus`, `safety_buffer`, `explanation`, `assumptions`, `uncertainty`, `suggested_action`, `evidence`, `is_granite_powered`, `granite_model`, `waste_risk`, `final_decision`, `final_quantity`, `rejection_reason`, `created_at`

---

## 💻 Installation & Running

### Prerequisites
* Python 3.10+
* Node.js v18+ & npm

### 1. Backend Setup
```bash
cd backend
python -m venv .venv
# Activate virtual environment:
# Windows: .venv\Scripts\activate
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt (or fastapi uvicorn sqlalchemy requests pydantic python-dotenv pytest)
python -m uvicorn app.main:app --reload --port 8000
```
* Backend API: `http://localhost:8000`
* Swagger UI Docs: `http://localhost:8000/docs`
* Granite Health Status: `http://localhost:8000/api/granite/status`

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
* Web Interface: `http://localhost:5173`

---

## 🧪 Testing

Execute the 18-step test suite covering calculations, API endpoints, Granite health check, failure handling, response parsing, and decision storage:

```bash
cd backend
pytest -v
```

---

## 🎬 Step-by-Step Demonstration Flow

1. **Open Dashboard** (`http://localhost:5173`):
   * View Expected Attendance, Estimated Consumption, Recommended Preparation, Expected Surplus.
   * View Food Waste Trend chart and IBM Granite status badge.
2. **Open Plan Tomorrow**:
   * Enter Expected Attendance: `900`, Day: `Monday`, Menu: `Rice, Sambar, Chicken, Veg Curry`, Special Event: `No`.
3. **Backend Computation**:
   * Backend calculates historical consumption rate, estimated consumption, recommended preparation, and expected surplus.
4. **Structured Context to Granite**:
   * Structured context JSON is passed to IBM Granite.
5. **Granite Generation**:
   * Granite generates Reasoning, Evidence, Assumptions, Uncertainty, and Suggested Action.
6. **Display Results**:
   * UI displays `CALCULATED RESULT` separately from `IBM GRANITE ANALYSIS`.
7. **Human Review**:
   * Manager reviews `HUMAN REVIEW REQUIRED` box and selects `ACCEPT`, `MODIFY`, or `REJECT`.
8. **Decision Saved**:
   * Manager selection is recorded into SQLite database audit trail.
9. **Open Food Waste Analysis**:
   * View key statistics and charts.
10. **Analyze with IBM Granite**:
    * Click "Analyze with IBM Granite" button or type query: *"Why was food waste high this week?"*.
11. **View Grounded Answer**:
    * View data-backed Granite answer grounded strictly in database records.
12. **Generate Weekly AI Report**:
    * Open Weekly Report page to generate executive summary and click Print/Export.
13. **Open Responsible AI**:
    * Review Fairness, Transparency, Ethics, Privacy, and Human Oversight pillars.

---

## 🛡️ Responsible AI Framework

* **Fairness**: Recommendations rely strictly on quantitative headcount and meal logs, never demographic profiling.
* **Transparency**: UI explicitly separates `CALCULATED RESULT` math from `IBM GRANITE ANALYSIS`.
* **Ethics**: Human-in-the-loop mandate ensures final prep authority remains with the canteen manager.
* **Privacy**: Only aggregated attendance and meal volume data are collected. Zero student PII.

---

## ⚠️ System Limitations & Future Roadmap

### Limitations
* Historical consumption rates may not predict sudden unannounced campus disruptions or weather shifts.
* Synthetic demo data (~100 records) is for demonstration and does not mirror specific institution data.
* Small historical datasets yield higher uncertainty estimates.

### Future Roadmap
* RFID / Biometric real-time student attendance scanner integration.
* IoT digital weighing scale hardware integration for automated trash log entries.
* Ingredient-level supply chain purchasing forecasts.
#   F o o d W i s e - A I  
 