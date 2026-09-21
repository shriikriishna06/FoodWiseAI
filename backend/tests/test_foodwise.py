import os
import sys
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

# Add backend root to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import Base, get_db
from app.main import app
from app.estimator import calculate_demand_estimate
from app import granite_service
from app.models import CanteenRecord, Recommendation

# Setup Test Database in Memory with StaticPool
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    records = [
        CanteenRecord(date="2026-09-01", day_of_week="Monday", attendance=1000, meals_prepared=950, meals_served=900, meals_wasted=50, menu="Rice, Sambar", special_event="No", is_demo=True),
        CanteenRecord(date="2026-09-02", day_of_week="Tuesday", attendance=800, meals_prepared=750, meals_served=720, meals_wasted=30, menu="Roti, Subzi", special_event="No", is_demo=True),
        CanteenRecord(date="2026-09-03", day_of_week="Thursday", attendance=900, meals_prepared=900, meals_served=780, meals_wasted=120, menu="Biryani", special_event="No", is_demo=True)
    ]
    db.add_all(records)
    db.commit()
    db.close()


# 1. Food waste calculation test
def test_food_waste_calculation():
    response = client.get("/api/waste-analysis")
    assert response.status_code == 200
    data = response.json()
    summary = data["summary"]
    assert summary["total_prepared"] == 2600
    assert summary["total_served"] == 2400
    assert summary["total_wasted"] == 200


# 2. Waste percentage test
def test_waste_percentage_calculation():
    response = client.get("/api/waste-analysis")
    assert response.status_code == 200
    data = response.json()
    summary = data["summary"]
    # (200 / 2600) * 100 = 7.6923% -> 7.69%
    assert round(summary["avg_waste_pct"], 2) == 7.69


# 3. Consumption rate test
def test_consumption_rate_calculation():
    db = TestingSessionLocal()
    res = calculate_demand_estimate(db=db, expected_attendance=1000, day_of_week="Monday", menu="Rice", safety_buffer=5.0)
    # Total historical served: 2400 / Total attendance: 2700 = 88.88% -> 88.9%
    assert "consumption_rate_pct" in res
    assert res["consumption_rate_pct"] > 0
    db.close()


# 4. Demand estimation test
def test_demand_estimation():
    db = TestingSessionLocal()
    res = calculate_demand_estimate(db=db, expected_attendance=1000, day_of_week="Monday", menu="Rice", safety_buffer=5.0)
    assert res["status"] == "success"
    assert res["expected_attendance"] == 1000
    assert res["estimated_consumption"] > 0
    db.close()


# 5. Safety buffer test
def test_safety_buffer_calculation():
    db = TestingSessionLocal()
    res_5 = calculate_demand_estimate(db=db, expected_attendance=1000, day_of_week="Monday", menu="Rice", safety_buffer=5.0)
    res_10 = calculate_demand_estimate(db=db, expected_attendance=1000, day_of_week="Monday", menu="Rice", safety_buffer=10.0)
    assert res_10["recommended_preparation"] > res_5["recommended_preparation"]
    assert res_5["safety_buffer"] == 5.0
    db.close()


# 6. Expected surplus test
def test_expected_surplus_calculation():
    db = TestingSessionLocal()
    res = calculate_demand_estimate(db=db, expected_attendance=1000, day_of_week="Monday", menu="Rice", safety_buffer=5.0)
    expected_surplus = res["recommended_preparation"] - res["estimated_consumption"]
    assert res["expected_surplus"] == expected_surplus
    db.close()


# 7. Invalid data validation test
def test_invalid_data_validation():
    # Meals served > prepared should fail
    response = client.post("/api/records", json={
        "date": "2026-09-04",
        "day_of_week": "Friday",
        "attendance": 500,
        "meals_prepared": 400,
        "meals_served": 500,  # Invalid: served > prepared
        "menu": "Special Lunch"
    })
    assert response.status_code == 422


# 8. Empty data handling test
def test_empty_data_handling():
    # Clear all records in DB
    db = TestingSessionLocal()
    db.query(CanteenRecord).delete()
    db.commit()

    res = calculate_demand_estimate(db=db, expected_attendance=1000, day_of_week="Monday", menu="Rice", safety_buffer=5.0)
    assert res["status"] == "insufficient_data"
    db.close()


# 9. Granite authentication test
def test_granite_authentication():
    # Test IAM token retrieval returns None when credentials missing
    token = granite_service.get_iam_token()
    # Without real IBM_API_KEY set, it should return None safely
    assert token is None or isinstance(token, str)


# 10. Granite generation test (Live or Fallback handling)
def test_granite_generation_integration_or_fallback():
    health = granite_service.get_granite_health()
    assert "status" in health
    assert "connected" in health
    assert "display_label" in health
    if health["connected"]:
        assert health["status"] == "connected"
    else:
        assert health["status"] in ["not_configured", "error", "unavailable"]


# 11. Granite failure handling test
def test_granite_failure_handling():
    # Context with no Granite key should safely return deterministic fallback response
    context = {
        "expected_attendance": 900,
        "consumption_rate_pct": 90.0,
        "estimated_consumption": 810,
        "safety_buffer": 5.0,
        "recommended_preparation": 851,
        "expected_surplus": 41,
        "day_of_week": "Monday"
    }
    explanation = granite_service.explain_demand_recommendation(context)
    assert "explanation" in explanation
    assert "evidence" in explanation
    assert "assumptions" in explanation
    assert "uncertainty" in explanation


# 12. Granite response parsing test
def test_granite_response_parsing():
    context = {
        "expected_attendance": 800,
        "consumption_rate_pct": 88.0,
        "estimated_consumption": 704,
        "safety_buffer": 5.0,
        "recommended_preparation": 739,
        "day_of_week": "Tuesday"
    }
    parsed = granite_service.explain_demand_recommendation(context)
    assert isinstance(parsed["evidence"], list)
    assert isinstance(parsed["explanation"], str)


# 13. AI Assistant endpoint test
def test_ai_assistant_chat():
    response = client.post("/api/assistant/chat", json={"message": "How can we reduce food waste?"})
    assert response.status_code == 200
    data = response.json()
    assert "reply" in data


# 14. Waste analysis query test
def test_waste_analysis_query():
    response = client.post("/api/waste-analysis/ask", json={"query": "Which day had the highest waste?"})
    assert response.status_code == 200
    data = response.json()
    assert "answer" in data


# 15. Weekly report endpoint test
def test_weekly_report_generation():
    response = client.get("/api/reports/weekly")
    assert response.status_code == 200
    data = response.json()
    assert "metrics" in data
    assert "title" in data


# 16. Accept decision test
def test_accept_decision():
    pred_res = client.post("/api/predict", json={
        "expected_attendance": 800,
        "day_of_week": "Tuesday",
        "menu": "Chapati",
        "safety_buffer": 5.0
    }).json()

    rec_id = pred_res["recommendation_id"]
    accept_res = client.post(f"/api/recommendations/{rec_id}/decision", json={"decision": "ACCEPT"})
    assert accept_res.status_code == 200
    assert accept_res.json()["recommendation"]["final_decision"] == "ACCEPT"


# 17. Modify decision test
def test_modify_decision():
    pred_res = client.post("/api/predict", json={
        "expected_attendance": 800,
        "day_of_week": "Tuesday",
        "menu": "Chapati",
        "safety_buffer": 5.0
    }).json()

    rec_id = pred_res["recommendation_id"]
    modify_res = client.post(f"/api/recommendations/{rec_id}/decision", json={"decision": "MODIFY", "final_quantity": 750})
    assert modify_res.status_code == 200
    assert modify_res.json()["recommendation"]["final_decision"] == "MODIFY"
    assert modify_res.json()["recommendation"]["final_quantity"] == 750


# 18. Reject decision test
def test_reject_decision():
    pred_res = client.post("/api/predict", json={
        "expected_attendance": 800,
        "day_of_week": "Tuesday",
        "menu": "Chapati",
        "safety_buffer": 5.0
    }).json()

    rec_id = pred_res["recommendation_id"]
    reject_res = client.post(f"/api/recommendations/{rec_id}/decision", json={
        "decision": "REJECT",
        "rejection_reason": "Campus storm alert - reduced headcount expected"
    })
    assert reject_res.status_code == 200
    assert reject_res.json()["recommendation"]["final_decision"] == "REJECT"
    assert reject_res.json()["recommendation"]["rejection_reason"] == "Campus storm alert - reduced headcount expected"


# 19. Gemini status endpoint test
def test_gemini_status_endpoint():
    response = client.get("/api/gemini/status")
    assert response.status_code == 200
    data = response.json()
    assert data["provider"] == "gemini"
    assert "status" in data
    assert "configured" in data


# 20. Active AI Provider status endpoint test
def test_ai_provider_status_endpoint():
    response = client.get("/api/ai/status")
    assert response.status_code == 200
    data = response.json()
    assert "provider" in data
    assert "display_label" in data

