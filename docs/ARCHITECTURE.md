# FoodWise AI — System Architecture & Technical Specification 🏗️

> **1M1B AI for Sustainability Virtual Internship Project**  
> **In Collaboration with IBM SkillsBuild & AICTE**  

---

## 📐 System Architecture Diagram

```text
                                  USER (Canteen Manager)
                                            │
                                            ▼
                                  FOODWISE AI FRONTEND
                             (React 18 + Tailwind CSS + Recharts)
                                            │
                                            ▼
                                  FASTAPI BACKEND API
                                      (Python 3.13)
                                            │
                     ┌──────────────────────┴──────────────────────┐
                     │                                             │
                     ▼                                             ▼
           DATABASE LAYER (SQLite)                      REQUEST PAYLOAD
         (CanteenRecord, Recommendation, User)                      │
                     │                                             │
                     └──────────────────────┬──────────────────────┘
                                            │
                                            ▼
                              DETERMINISTIC ESTIMATION ENGINE
                               (Consumption Rate Math & Buffer)
                                            │
                                            ▼
                                    STRUCTURED CONTEXT
                               (JSON metrics, DB stats, RAG)
                                            │
                                            ▼
                                   IBM GRANITE SERVICE
                         (IBM watsonx.ai REST API - granite-3-8b)
                                            │
                     ┌──────────────────────┼──────────────────────┐
                     │                      │                      │
                     ▼                      ▼                      ▼
             DEMAND EXPLANATION      WASTE PATTERN        WEEKLY REPORT & RAG
                     │                      │                      │
                     └──────────────────────┼──────────────────────┘
                                            │
                                            ▼
                                   HUMAN REVIEW STAGE
                                (ACCEPT / MODIFY / REJECT)
                                            │
                                            ▼
                                  RECOMMENDATION AUDIT LOG
                                            │
                                            ▼
                                  PERSISTENT DB STORAGE
```

---

## 🧩 Architectural Components

### 1. Frontend Layer (`frontend/`)
* **Framework**: React 18 with Vite build tool.
* **Styling & UI**: Tailwind CSS, Lucide Icons, custom dark glassmorphism design.
* **Data Visualization**: Recharts library (Waste Trend, Prepared vs Served, Attendance vs Consumption, Waste % Over Time).
* **State & API**: Fetch API wrappers targeting backend `/api/*` endpoints.
* **Features**:
  * Dashboard with IBM Granite Health Badge.
  * AI Demand Predictor & Tomorrow Planner.
  * Canteen Historical Records (with CSV Import / Export).
  * Food Waste Analytics.
  * FoodWise AI Conversational Assistant (RAG augmented).
  * Weekly Executive Report Generator.
  * Recommendation Audit History.
  * Responsible AI Framework & About Project views.

---

### 2. Backend API Layer (`backend/app/main.py`)
* **Framework**: FastAPI (Asynchronous Python framework with Automatic OpenAPI Swagger documentation).
* **CORS Middleware**: Configured for local & cross-origin frontend communication.
* **Endpoints**:
  * `GET /api/health` — Comprehensive system & Granite health check.
  * `GET /api/granite/status` — IBM Granite connection status endpoint.
  * `GET /api/dashboard/stats` — Central dashboard metrics & chart datasets.
  * `POST /api/predict` — Food demand estimation & IBM Granite explanation.
  * `POST /api/planner` — Advance next-day planning.
  * `GET /api/records` & `POST /api/records` — Historical record listing & validated creation.
  * `POST /api/records/import-csv` & `GET /api/records/export-csv` — Bulk CSV data handling.
  * `GET /api/waste-analysis` & `POST /api/waste-analysis/ask` — Data analytics & grounded Granite queries.
  * `POST /api/assistant/chat` — Conversational assistant with RAG context.
  * `GET /api/reports/weekly` — Executive report generation via Granite.
  * `GET /api/recommendations` & `POST /api/recommendations/{id}/decision` — Audit trail & Human-in-the-Loop decisions.

---

### 3. Deterministic Estimation Engine (`backend/app/estimator.py`)
* **Purpose**: Calculates exact, explainable food preparation targets using deterministic formulas.
* **Core Logic**:
  1. Filters historical DB records for target day of week (e.g. Mondays).
  2. Computes historical student meal consumption rate:
     $$\text{Consumption Rate} = \frac{\text{Total Meals Served}}{\text{Total Student Attendance}}$$
     *(Bounded between 60% and 99%)*
  3. Computes estimated student meal consumption:
     $$\text{Estimated Consumption} = \text{Expected Attendance} \times \text{Consumption Rate}$$
  4. Applies configurable safety buffer multiplier (default 5.0%):
     $$\text{Recommended Preparation} = \text{Estimated Consumption} \times \left(1 + \frac{\text{Safety Buffer}}{100}\right)$$
  5. Computes expected surplus buffer meals:
     $$\text{Expected Surplus} = \text{Recommended Preparation} - \text{Estimated Consumption}$$

---

### 4. IBM Granite AI Service Layer (`backend/app/granite_service.py`)
* **Platform**: IBM watsonx.ai REST API.
* **Model Identifier**: `ibm/granite-3-8b-instruct`.
* **Authentication**: IBM Cloud IAM API Key -> Bearer OAuth Token via `https://iam.cloud.ibm.com/identity/token`.
* **System Prompt Mandate**: Centralized guidelines enforcing ground truth, prohibiting false guarantee claims (saving/waste), requiring uncertainty disclaimers, and declaring human manager authority.
* **Fault-Tolerant Fallback**: If credentials are absent or IBM service is unreachable, system returns grounded deterministic responses with `is_granite_powered: false` and status notices (`IBM GRANITE ● Not Configured` / `Unavailable`).

---

### 5. RAG Knowledge Base (`backend/app/rag_knowledge.py`)
* **Purpose**: Augments Granite chat queries with verified UN SDG 12, SDG 13, and food waste reduction documents.
* **Retrieval Method**: Vector similarity indexing / TF-IDF keyword relevance over curated sustainability documents.

---

### 6. Database & Persistence Layer (`backend/app/database.py` & `models.py`)
* **Database**: SQLite (`foodwise.db`).
* **ORM**: SQLAlchemy.
* **Tables**:
  * `users` — Manager profile information.
  * `canteen_records` — Daily historical logs (`date`, `day_of_week`, `attendance`, `meals_prepared`, `meals_served`, `meals_wasted`, `menu`, `special_event`, `is_demo`).
  * `recommendations` — AI decision audit trail (`date`, `expected_attendance`, `estimated_consumption`, `recommended_preparation`, `expected_surplus`, `explanation`, `assumptions`, `uncertainty`, `suggested_action`, `is_granite_powered`, `granite_model`, `waste_risk`, `final_decision`, `final_quantity`, `rejection_reason`).

---

### 7. Human Review & Audit Trail (`backend/app/main.py`)
* **Mandate**: Human-in-the-Loop decision support.
* **Workflow**: Every recommendation defaults to state `PENDING`. The canteen manager reviews evidence and selects:
  * `ACCEPT`: Sets `final_quantity` = `recommended_preparation`.
  * `MODIFY`: Sets `final_quantity` to custom manager count.
  * `REJECT`: Records rejection reason and cancels recommendation.
