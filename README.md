# 🍽️ FoodWise AI

### AI-Powered Food Waste Reduction Assistant

> **Smarter Food Planning. Less Waste.**

FoodWise AI is an AI-powered decision-support system designed to help **college canteens predict meal demand, reduce food wastage, analyze waste patterns, and make data-driven preparation decisions**.

The system combines historical meal data, attendance, menu information, events, and actual waste records to generate explainable food-preparation recommendations.

---

## 🌱 1M1B AI for Sustainability

FoodWise AI is developed as part of the **1M1B AI for Sustainability Virtual Internship** in collaboration with **IBM SkillsBuild and AICTE**.

### Primary Sustainable Development Goal

**SDG 12 — Responsible Consumption and Production**

### SDG Target

**Target 12.3 — Reduce food losses and food waste.**

### Secondary SDG

**SDG 13 — Climate Action**

Food waste contributes to unnecessary resource consumption and environmental impact. By improving demand prediction and preparation planning, FoodWise AI aims to help canteens make better use of food resources.

---

# 📌 Problem Statement

College canteens often prepare food based on estimated attendance, previous experience, or rough assumptions.

This can result in:

- Excess food preparation
- Unnecessary food waste
- Food shortages
- Increased operational costs
- Poor visibility into recurring waste patterns
- Difficulty identifying why waste occurs
- Limited use of historical data for future planning

### Problem

> **How might we use AI to predict and reduce food wastage in college canteens so that food resources, money, and environmental impact can be managed more sustainably?**

---

# 💡 Our Solution

FoodWise AI provides a centralized platform that helps canteen managers:

1. Analyze historical meal data
2. Consider expected attendance
3. Consider menu information
4. Consider events and other demand factors
5. Predict expected meal demand
6. Recommend an appropriate preparation quantity
7. Explain why the recommendation was generated
8. Track prepared, served, and wasted food
9. Analyze recurring waste patterns
10. Generate weekly sustainability reports
11. Ask questions through an AI assistant
12. Keep the final decision with a human canteen manager

---

# 🎯 Target Users

FoodWise AI is designed primarily for:

- College canteen managers
- College administration
- Canteen staff
- Procurement teams
- Food-service supervisors
- Sustainability coordinators

---

# ⚙️ Core Features

## 1. 📊 Canteen Dashboard

Provides an overview of:

- Expected demand
- Recommended preparation quantity
- Meals prepared
- Meals served
- Food wasted
- Surplus estimates
- Key operational indicators

---

## 2. 🤖 AI Demand Prediction

The system estimates expected meal demand using operational information such as:

- Historical meal data
- Attendance
- Menu
- Events
- Previous preparation quantities
- Previous served quantities
- Previous waste

The prediction is used as a **decision-support recommendation**, rather than an autonomous decision.

---

## 3. 🧠 Explainable AI

FoodWise AI does not simply provide a number.

The system can provide a rationale explaining factors behind the recommendation.

For example:

```text
Recommended preparation: 420 meals

Reason:
Expected attendance is 450.
Historical consumption is approximately 92%.
4. ♻️ WASTE ANALYSIS

FoodWise AI compares:

Prepared
    ↓
Served
    ↓
Wasted

This allows the system to identify:

High-waste days
Recurring patterns
Menu-related waste
Excess preparation
Demand estimation errors
Changes in waste over time
5. 💬 AI ASSISTANT

The integrated AI assistant allows users to ask natural-language questions about the canteen.

Example questions
Why was today's preparation quantity reduced?

Which meals generated the most waste this week?

What was our average waste last week?

Why is today's predicted demand higher?

What should we monitor next week?

The assistant can use relevant operational data as context to provide grounded responses.

6. 📈 WEEKLY REPORTS

FoodWise AI can generate weekly operational summaries containing:

Total meals prepared
Total meals served
Total meals wasted
Waste trends
Demand trends
Key observations
Sustainability indicators
7. 👤 HUMAN-IN-THE-LOOP DECISION MAKING

AI does not automatically control food preparation.

The canteen manager can:

ACCEPT
MODIFY
REJECT

an AI recommendation.

The final preparation decision remains with the human decision-maker.

8. 📁 CSV IMPORT / EXPORT

Existing canteen records can be imported and exported using CSV files.

This makes it easier to transition from manual record keeping to the FoodWise AI system.

🏗️ SYSTEM ARCHITECTURE
                    ┌───────────────────────────┐
                    │      React Frontend       │
                    │                           │
                    │ Dashboard / Analytics     │
                    │ Planner / AI Assistant    │
                    └─────────────┬─────────────┘
                                  │
                                  ▼
                    ┌───────────────────────────┐
                    │      FastAPI Backend      │
                    │                           │
                    │ REST APIs / Business      │
                    │ Logic / Decision Flow     │
                    └─────────────┬─────────────┘
                                  │
              ┌───────────────────┼───────────────────┐
              │                   │                   │
              ▼                   ▼                   ▼
     ┌────────────────┐  ┌────────────────┐  ┌─────────────────┐
     │ Demand Engine  │  │    Database    │  │ Generative AI   │
     │                │  │ SQLite + ORM   │  │ Gemini / Granite│
     └────────────────┘  └────────────────┘  └─────────────────┘
              │                   │                   │
              └───────────────────┼───────────────────┘
                                  ▼
                    ┌───────────────────────────┐
                    │ AI Recommendation         │
                    │ + Explanation             │
                    └─────────────┬─────────────┘
                                  ▼
                    ┌───────────────────────────┐
                    │      Human Manager        │
                    │                           │
                    │ ACCEPT / MODIFY / REJECT  │
                    └─────────────┬─────────────┘
                                  ▼
                    ┌───────────────────────────┐
                    │      Actual Food Data     │
                    │                           │
                    │ Prepared / Served / Waste │
                    └─────────────┬─────────────┘
                                  ▼
                    ┌───────────────────────────┐
                    │ Analytics & Feedback Loop │
                    └───────────────────────────┘
🔄 CORE WORKFLOW
Attendance
     +
Historical Data
     +
Menu
     +
Events
     │
     ▼
┌─────────────────────┐
│ AI Demand Prediction│
└──────────┬──────────┘
           ▼
┌──────────────────────────┐
│ Preparation Recommendation│
└──────────┬───────────────┘
           ▼
┌─────────────────────┐
│ Explanation         │
└──────────┬──────────┘
           ▼
┌─────────────────────┐
│ Human Manager       │
└──────────┬──────────┘
           │
      ┌────┴────┐
      ▼         ▼
   ACCEPT     MODIFY
      │         │
      └────┬────┘
           ▼
     Food Preparation
           │
           ▼
      Food Serving
           │
           ▼
    Waste Measurement
           │
           ▼
     Waste Analysis
           │
           ▼
     Weekly Reports
           │
           ▼
    Future Planning
🧠 AI ARCHITECTURE

FoodWise AI separates deterministic calculations from generative AI.

Deterministic Layer

Responsible for:

Demand calculations
Preparation recommendations
Waste calculations
KPI calculations
Historical analysis
Data validation
Generative AI Layer

Responsible for:

Natural-language explanations
AI assistant conversations
Summarization
Operational insights
Grounded responses

This separation helps prevent generative AI from becoming the source of truth for numerical calculations.

🔍 AI PROVIDER ARCHITECTURE

FoodWise AI supports a provider-based AI architecture.

                  ┌─────────────────────┐
                  │    AI Provider      │
                  │     Interface       │
                  └──────────┬──────────┘
                             │
             ┌───────────────┼───────────────┐
             │               │               │
             ▼               ▼               ▼
       ┌───────────┐   ┌───────────┐   ┌───────────┐
       │  Gemini   │   │  Granite  │   │  Fallback │
       │  Provider │   │  Provider │   │   Engine  │
       └───────────┘   └───────────┘   └───────────┘

This allows the application to switch AI providers without redesigning the entire application.

🧰 TECHNOLOGY STACK
Frontend
React
Vite
Tailwind CSS
Recharts
JavaScript
Backend
Python
FastAPI
SQLAlchemy
Uvicorn
Database
SQLite
SQLAlchemy ORM
AI
Google Gemini
IBM Granite / watsonx.ai integration
Deterministic fallback engine
Development & Testing
Git
GitHub
pytest
REST APIs
VS Code
📂 PROJECT STRUCTURE
FoodWise-AI/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── scanners/
│   │   ├── llm/
│   │   ├── main.py
│   │   └── ...
│   │
│   ├── alembic/
│   ├── requirements.txt
│   └── .venv/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   │
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│
├── .env.example
├── .gitignore
└── README.md

.venv, node_modules, .env, database files, and other local/generated files should not be committed to GitHub.

🚀 GETTING STARTED
Prerequisites

Install:

Python 3.13+
Node.js
npm
Git
🔧 BACKEND SETUP

Navigate to the backend:

cd backend

Create the virtual environment:

python -m venv .venv

Activate it on Windows PowerShell:

.\.venv\Scripts\Activate.ps1

Install dependencies:

pip install -r requirements.txt

If required:

pip install python-multipart

Start the FastAPI server:

python -m uvicorn app.main:app --reload --port 8000

Backend:

http://localhost:8000

API documentation:

http://localhost:8000/docs
🎨 FRONTEND SETUP

Open another terminal:

cd frontend

Install dependencies:

npm install

Start the development server:

npm run dev

Frontend:

http://localhost:5173
🔐 ENVIRONMENT VARIABLES

Create a local .env file based on .env.example.

Example:

AI_PROVIDER=gemini

GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=YOUR_GEMINI_MODEL

IBM_API_KEY=
IBM_PROJECT_ID=
IBM_URL=https://us-south.ml.cloud.ibm.com
GRANITE_MODEL_ID=ibm/granite-3-8b-instruct
⚠️ SECURITY

Never commit real API keys to GitHub.

Never put the following into the repository:

.env
API keys
Passwords
Access tokens
Private credentials

Use .env.example for placeholder configuration.

📊 EXPECTED IMPACT

FoodWise AI is designed to help canteens measure improvements using operational indicators.

Food Waste

Track:

Prepared Meals
Served Meals
Wasted Meals
Waste Percentage
Demand Planning

Compare:

Predicted Demand
Actual Demand
Operational Efficiency

Track:

Surplus meals
Shortages
Preparation accuracy
Weekly waste trends
Sustainability

The system can support measurement and reporting related to:

Food waste reduction
Resource efficiency
Responsible consumption
Sustainability awareness
📈 KPI CALCULATION

A simple waste percentage can be calculated as:

Waste % = (Wasted Meals / Prepared Meals) × 100
Example
Prepared = 500 meals
Served   = 450 meals
Wasted   = 50 meals

Waste % = (50 / 500) × 100

Waste % = 10%

These measurements can be tracked over time to identify trends.

👤 HUMAN-IN-THE-LOOP

FoodWise AI is intentionally designed so that AI does not independently control canteen operations.

AI Prediction
      ↓
AI Recommendation
      ↓
Explanation
      ↓
Human Manager
      ↓
Final Decision

This ensures that operational responsibility remains with the appropriate human decision-maker.

🔐 RESPONSIBLE AI

FoodWise AI follows a human-centered approach to AI-assisted decision making.

Transparency

The system should explain the reasoning behind preparation recommendations.

Human Oversight

AI recommendations can be:

ACCEPTED
MODIFIED
REJECTED

by the responsible manager.

Privacy

Only necessary operational information should be collected.

Personal information should be minimized wherever possible.

Security

API keys and credentials must remain on the backend and must never be exposed through frontend code or committed to source control.

AI Limitations

AI-generated explanations should not replace underlying numerical calculations.

The system should distinguish between:

Calculated data
Historical observations
AI-generated explanations
Human decisions
🧪 TESTING

Backend tests:

pytest

Frontend production build:

npm run build
🌐 API ENDPOINTS

The application includes API functionality for:

/api/predict

/api/assistant/chat

/api/waste-analysis/ask

/api/reports/weekly

/api/planner

/api/recommendations/{id}/decision

/api/dashboard/stats

/api/granite/status

The exact available endpoints may evolve as development continues.

🗃️ DATA FLOW
Historical Data
      +
Attendance
      +
Menu
      +
Events
      ↓
Demand Prediction
      ↓
Preparation Recommendation
      ↓
Human Decision
      ↓
Actual Preparation
      ↓
Meals Served
      ↓
Waste Recorded
      ↓
Waste Analysis
      ↓
Weekly Report
      ↓
Future Planning

This creates a continuous improvement loop.

🌍 SUSTAINABILITY CONNECTION
SDG 12 — Responsible Consumption and Production

FoodWise AI primarily addresses responsible consumption and production by supporting better food planning and reducing avoidable waste.

SDG 12.3

The project is aligned with the goal of reducing food loss and food waste.

SDG 13 — Climate Action

Reducing unnecessary food waste can also support broader climate-related sustainability efforts through improved resource efficiency.

🎓 PROJECT CONTEXT

Program:
1M1B AI for Sustainability Virtual Internship

Partners:
1M1B × IBM SkillsBuild × AICTE

Project:
FoodWise AI

Category:
AI for Sustainability

Primary SDG:
SDG 12 — Responsible Consumption and Production

Secondary SDG:
SDG 13 — Climate Action

🔮 FUTURE ENHANCEMENTS

Potential future improvements include:

Advanced time-series forecasting
Weather-aware demand prediction
Holiday and academic-calendar integration
Menu popularity prediction
Computer vision for plate-waste analysis
Automated procurement recommendations
Multi-canteen support
Mobile application
IoT-based food monitoring
Advanced sustainability metrics
Carbon-footprint estimation
Advanced anomaly detection
Personalized menu planning
Integration with college attendance systems
🏆 PROJECT VISION

Smarter Food Planning. Less Waste.

FoodWise AI aims to transform college canteen planning from:

Guess → Prepare → Waste → Record

into:

Predict → Explain → Decide → Measure → Learn → Improve
📜 LICENSE

This project is developed as an educational and sustainability-focused prototype.

License details can be added according to the project's final distribution requirements.

👨‍💻 BUILT FOR
1M1B AI FOR SUSTAINABILITY VIRTUAL INTERNSHIP
FoodWise AI

Smarter Food Planning. Less Waste. 🌱
Today's menu has lower historical demand.
A small safety margin has been included.
