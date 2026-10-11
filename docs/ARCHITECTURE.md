# FoodWise AI — System Architecture

## Purpose

FoodWise AI is an academic prototype for college canteen demand planning and food-waste analysis. It helps a manager estimate meal demand, review historical waste, and record a final human decision.

## Architecture

```text
React frontend
  ├── Overview, meal planning, records, waste trends and weekly report
  └── REST requests
        ↓
FastAPI backend
  ├── Local Random Forest demand model
  ├── Optional Gemini text generation
  └── SQLite database
        ↓
Prediction and explanation
        ↓
Manager reviews and accepts, modifies or rejects
        ↓
Recommendation decision stored for audit
```

## Demand prediction

At FastAPI startup, `backend/app/demand_model.py` trains a scikit-learn Random Forest regressor to estimate meals served using attendance, day of week, menu and special-event status. The model pipeline is saved as `backend/model_artifacts/demand_model.pkl`; a data fingerprint lets the app reuse the saved model while source records are unchanged. Model files are generated locally and ignored by Git.

The model uses at least 20 historical records. With fewer records, `backend/app/estimator.py` uses the historical consumption-rate baseline. It adds the configured safety buffer to estimated meals served to calculate the recommended preparation quantity. The model predicts served meals; waste is separately calculated from meals prepared versus meals served.

The repository seeds synthetic demonstration data. Model evaluation on this synthetic data is for demonstrating the pipeline only; it does not establish real-world accuracy. Real canteen records and evaluation on later dates are needed before operational use.

## Application components

- **Frontend:** React, Vite, Tailwind CSS and Recharts; meal planning, overview, record entry/import, waste analysis, weekly report and manager review.
- **Backend:** FastAPI endpoints in `backend/app/main.py`; SQLAlchemy data access.
- **Database:** SQLite historical canteen records and recommendation decisions.
- **Optional language model:** Gemini can support natural-language explanations and reports. It is separate from local numerical prediction; demand forecasts run without API credentials.
- **Fallback responses:** Local data-grounded responses are available when Gemini is not configured.

## Human review

Recommendations are stored with a pending decision. The canteen manager can accept, modify or reject a recommendation. The system records that selection and does not automatically control food preparation.
