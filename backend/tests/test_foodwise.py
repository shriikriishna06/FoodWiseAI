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
from app import demand_model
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


def test_dashboard_does_not_show_a_meal_plan_before_one_is_created():
    response = client.get("/api/dashboard/stats")
    assert response.status_code == 200
    data = response.json()
    assert data["latest_recommendation"] is None
    assert data["cards"] == {
        "expected_attendance": None,
        "recommended_preparation": None,
        "estimated_consumption": None,
        "expected_surplus": None,
    }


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


def test_demand_model_is_saved_and_reused(monkeypatch, tmp_path):
    monkeypatch.setattr(demand_model, "MODEL_PATH", tmp_path / "demand_model.pkl")
    db = TestingSessionLocal()
    records = [
        CanteenRecord(
            date=f"2026-09-{day:02d}",
            day_of_week=("Monday", "Tuesday", "Wednesday", "Thursday", "Friday")[day % 5],
            attendance=700 + day * 10,
            meals_prepared=700 + day * 10,
            meals_served=600 + day * 8,
            meals_wasted=100 + day * 2,
            menu=f"Menu {day % 3}",
            special_event="Campus event" if day % 7 == 0 else "No",
            is_demo=True,
        )
        for day in range(1, 21)
    ]
    db.add_all(records)
    db.commit()

    result = calculate_demand_estimate(
        db=db,
        expected_attendance=900,
        day_of_week="Monday",
        menu="Menu 1",
        safety_buffer=5.0,
    )

    assert result["prediction_method"] == "random_forest"
    assert result["prediction_model"] == "Random Forest Regressor"
    assert result["training_records"] == 23
    assert result["validation_mae"] >= 0
    assert result["baseline_mae"] >= 0
    assert result["trained_on_synthetic_data"] is True
    assert result["model_reused"] is False
    assert demand_model.MODEL_PATH.exists()
    assert demand_model.MODEL_PATH.suffix == ".pkl"
    assert 0 <= result["estimated_consumption"] <= 900

    reused_result = calculate_demand_estimate(
        db=db,
        expected_attendance=900,
        day_of_week="Monday",
        menu="Menu 1",
        safety_buffer=5.0,
    )
    assert reused_result["model_reused"] is True
    assert reused_result["estimated_consumption"] == result["estimated_consumption"]

    records[0].meals_served += 1
    db.commit()
    updated_result = calculate_demand_estimate(
        db=db,
        expected_attendance=900,
        day_of_week="Monday",
        menu="Menu 1",
        safety_buffer=5.0,
    )
    assert updated_result["model_reused"] is False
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


# 9. Waste analysis query test
def test_waste_analysis_query():
    response = client.post("/api/waste-analysis/ask", json={"query": "Which day had the highest waste?"})
    assert response.status_code == 200
    data = response.json()
    assert "answer" in data


# 10. Weekly report endpoint test
def test_weekly_report_generation():
    response = client.get("/api/reports/weekly")
    assert response.status_code == 200
    data = response.json()
    assert "metrics" in data
    assert "title" in data


# 12. Accept decision test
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


# 13. Modify decision test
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


# 14. Reject decision test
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


# 15. Gemini status endpoint test
def test_gemini_status_endpoint():
    response = client.get("/api/gemini/status")
    assert response.status_code == 200
    data = response.json()
    assert data["provider"] == "gemini"
    assert "status" in data
    assert "configured" in data


# 16. Active AI Provider status endpoint test
def test_ai_provider_status_endpoint():
    response = client.get("/api/ai/status")
    assert response.status_code == 200
    data = response.json()
    assert "provider" in data
    assert "display_label" in data

def test_weekly_report_uses_latest_calendar_week_only():
    for day, prepared in [("2026-09-06", 600), ("2026-09-07", 80), ("2026-09-13", 120)]:
        response = client.post("/api/records", json={
            "date": day, "attendance": prepared, "meals_prepared": prepared,
            "meals_served": prepared - 2, "menu": "Lunch",
        })
        assert response.status_code == 200
    report = client.get("/api/reports/weekly").json()
    assert (report["period_start"], report["period_end"]) == ("2026-09-07", "2026-09-13")
    assert report["record_count"] == 2
    assert report["demo_record_count"] == 0
    assert report["metrics"]["total_prepared"] == 200
    assert report["metrics"]["total_wasted"] == 4
    assert client.get("/api/waste-analysis").json()["summary"]["total_prepared"] == 3400


def test_weekly_report_handles_legacy_invalid_dates():
    with TestingSessionLocal() as db:
        db.query(CanteenRecord).update({"date": "not a date"})
        db.commit()
    assert "message" in client.get("/api/reports/weekly").json()


def test_import_checks_dates_preserves_source_and_explains_skipped_rows():
    csv_text = (
        "date,day_of_week,attendance,meals_prepared,meals_served,is_demo\n"
        "2026-09-06,,10,10,7,true\n"
        "2026-09-06,Monday,10,10,7,false\n"
        "2026-02-30,,10,10,7,false\n"
        "2026-09-07,,10,5,7,false\n"
    )
    response = client.post("/api/records/import-csv", files={
        "file": ("log.CSV", csv_text.encode("utf-8-sig"), "text/csv"),
    })
    assert response.status_code == 200
    assert response.json()["imported_count"] == 1
    assert len(response.json()["errors"]) == 3
    assert "Sunday" in response.json()["errors"][0]
    record = client.get("/api/records").json()[0]
    assert record["day_of_week"] == "Sunday" and record["is_demo"] is True
    assert "is_demo" in client.get("/api/records/export-csv").text.splitlines()[0]
    bad = client.post("/api/records/import-csv", files={"file": ("bad.csv", "date,attendance\n")})
    assert bad.status_code == 400


def test_reset_preserves_entered_records_and_saved_decisions():
    created = client.post("/api/records", json={
        "date": "2026-12-01", "attendance": 200, "meals_prepared": 180,
        "meals_served": 145, "menu": "Rice",
    }).json()
    assert created["day_of_week"] == "Tuesday"
    result = client.post("/api/predict", json={"expected_attendance": 120, "day_of_week": "Monday", "menu": "Rice"}).json()
    path = f"/api/recommendations/{result['recommendation_id']}/decision"
    assert client.post(path, json={"decision": "MODIFY", "final_quantity": 88}).status_code == 200
    for _ in range(2):
        assert client.post("/api/demo/reset").json()["record_count"] == 101
    records = client.get("/api/records").json()
    assert [(r["id"], r["meals_served"]) for r in records if not r["is_demo"]] == [(created["id"], 145)]
    assert client.get("/api/recommendations").json()[0]["final_quantity"] == 88


def test_decision_changes_replace_previous_quantity_and_reason():
    plan = client.post("/api/predict", json={"expected_attendance": 80, "day_of_week": "Monday", "menu": "Rice", "safety_buffer": 0}).json()
    assert plan["estimated_consumption"] == plan["recommended_preparation"]
    path = f"/api/recommendations/{plan['recommendation_id']}/decision"
    for invalid in [{"decision": "MODIFY"}, {"decision": "MODIFY", "final_quantity": -1}]:
        assert client.post(path, json=invalid).status_code == 422
    rejected = client.post(path, json={"decision": "REJECT", "rejection_reason": "Closed"}).json()["recommendation"]
    assert rejected["final_quantity"] is None
    modified = client.post(path, json={"decision": "MODIFY", "final_quantity": 0}).json()["recommendation"]
    assert modified["final_quantity"] == 0 and modified["rejection_reason"] is None
    accepted = client.post(path, json={"decision": "ACCEPT"}).json()["recommendation"]
    assert accepted["final_quantity"] == plan["recommended_preparation"]


@pytest.mark.parametrize("served", [0, 20, 100])
def test_small_sample_estimate_uses_observed_rate(served):
    with TestingSessionLocal() as db:
        db.query(CanteenRecord).update({"attendance": 100, "meals_served": served})
        db.commit()
        result = calculate_demand_estimate(db, 100, "Monday", "Lunch", safety_buffer=0)
        assert result["estimated_consumption"] == served
        assert result["prediction_method"] == "historical_rate"
