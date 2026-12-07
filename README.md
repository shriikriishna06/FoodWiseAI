# FoodWise AI

FoodWise AI is an academic prototype for college canteen meal planning and food-waste tracking. It helps a manager estimate how many meals may be served, choose a preparation quantity, record daily results, and review waste trends.

> **Demo data notice:** The included records are computer-generated examples, not actual data collected from a college canteen. The model and its evaluation demonstrate the workflow only; they do not establish real-world accuracy.

## What it does

- **Overview:** View the latest meal plan and recorded preparation, serving, and waste trends.
- **Plan meals:** Enter expected attendance, day, menu, and any special event. The app estimates meals served and adds a configurable buffer to recommend meals to prepare.
- **Canteen records:** Add or import historical records. Recorded waste is calculated from meals prepared and meals served.
- **Waste and reports:** Review waste patterns and print a weekly summary.
- **Manager review:** Accept, modify, or reject a meal recommendation. The app does not place kitchen orders.

### Collecting canteen records

Download the blank CSV from **Canteen Records** and enter one row per service. Record the date, attendance, meals prepared, meals served, menu, and any special event. Use the same unit for prepared and served meals. The difference counts unserved portions. Measuring plate waste or discarded food by weight requires a separate measurement. The importer derives the weekday from the date and explains which rows it skipped. Imports append rows, so reimporting an entire file duplicates previously accepted rows.

The weekly report covers Monday through Sunday of the latest dated record. The report shows its date range and how many of its records are synthetic. New CSV exports preserve the demo flag. Older exports lack this field, so mark known synthetic rows with `is_demo=true` before importing them.

## Demand model

The local scikit-learn Random Forest estimates **meals served** from historical attendance, day of week, menu, and special-event status. The recommended preparation quantity includes the chosen safety buffer; predicted meals served and food waste are separate measurements.

On backend startup, the model is trained and evaluated on time-ordered records, then saved to `backend/model_artifacts/demand_model.pkl`. The app reuses that file while the source records are unchanged and retrains if the records change. The generated model file is ignored by Git. With fewer than 20 records, the app uses a historical consumption-rate baseline instead.

The bundled synthetic records are useful for trying the workflow, but a holdout score on synthetic records is not evidence of real-world performance. Replace them with actual canteen records and evaluate predictions on later dates before operational use.

## Run locally on Windows

Prerequisites: Python 3.13 or newer, Node.js, and npm.

### 1. Start the backend

In PowerShell from the repository root:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

The API is at <http://localhost:8000>; interactive API documentation is at <http://localhost:8000/docs>. On the first launch, the backend seeds demonstration records and trains the local model if there are enough records.

### 2. Start the frontend

In a second PowerShell window from the repository root:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, normally <http://localhost:5173>.

## Optional Gemini features

Gemini is not needed to train or run numerical meal forecasts. Optional text explanations and report features can use Gemini when configured. Copy `backend/.env.example` to `backend/.env` and set your own `GEMINI_API_KEY`. Keep the key in the backend environment file; never put it in frontend code or commit it.

## Main technologies

- Frontend: React, Vite, Tailwind CSS, Recharts
- Backend: Python, FastAPI, SQLAlchemy, scikit-learn
- Storage: SQLite
- Optional language features: Google Gemini

## Validation

Run the focused backend tests from the repository root:

```powershell
.\backend\.venv\Scripts\python.exe -m pytest backend\tests\test_foodwise.py -q
```

Build the frontend:

```powershell
cd frontend
npm run build
```
