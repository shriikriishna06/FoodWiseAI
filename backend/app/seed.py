from sqlalchemy import text
from sqlalchemy.orm import Session
from app.database import Base, engine, SessionLocal
from app.models import User, CanteenRecord, Recommendation
from app.demo_data import generate_synthetic_demo_records

def migrate_db():
    """
    Ensures new columns exist in sqlite database without losing data.
    """
    Base.metadata.create_all(bind=engine)
    with engine.connect() as conn:
        # Check recommendations columns
        result = conn.execute(text("PRAGMA table_info(recommendations)")).fetchall()
        column_names = [row[1] for row in result]
        
        if "evidence" not in column_names:
            conn.execute(text("ALTER TABLE recommendations ADD COLUMN evidence TEXT"))
        conn.commit()

def seed_database():
    migrate_db()
    db: Session = SessionLocal()
    try:
        user_count = db.query(User).count()
        if user_count == 0:
            default_user = User(
                name="Alex Morgan",
                email="manager@collegecanteen.edu",
                role="College Canteen Manager"
            )
            db.add(default_user)

        record_count = db.query(CanteenRecord).count()
        if record_count == 0:
            demo_records = generate_synthetic_demo_records(100)
            for r in demo_records:
                record_obj = CanteenRecord(**r)
                db.add(record_obj)
            seed_recommendations(db)
        db.commit()

    finally:
        db.close()

def seed_recommendations(db: Session):
    rec_count = db.query(Recommendation).count()
    if rec_count > 0:
        return

    recs = [
        {
            "date": "2026-09-17",
            "day_of_week": "Thursday",
            "menu": "Variety Rice (Lemon/Tomato), Curd Rice, Kootu",
            "special_event": "No",
            "expected_attendance": 900,
            "estimated_consumption": 810,
            "recommended_preparation": 851,
            "expected_surplus": 41,
            "safety_buffer": 5.0,
            "explanation": "Calculated from historical Thursday consumption and a 5.0% safety buffer.",
            "assumptions": "Historical student attendance and meal consumption patterns are representative.",
            "uncertainty": "Actual demand may differ due to unexpected student attendance variations.",
            "suggested_action": "Use recommendation as a baseline estimate. Review headcount at 10am before final batch cooking.",
            "evidence": '["Expected attendance: 900", "Historical consumption rate: 90.0%"]',
            "waste_risk": "Moderate",
            "final_decision": "ACCEPT",
            "final_quantity": 851,
            "rejection_reason": None
        },
        {
            "date": "2026-09-16",
            "day_of_week": "Wednesday",
            "menu": "Special Biryani, Raita, Egg Curry, Gravy",
            "special_event": "Campus Tech Fest",
            "expected_attendance": 1050,
            "estimated_consumption": 965,
            "recommended_preparation": 1013,
            "expected_surplus": 48,
            "safety_buffer": 5.0,
            "explanation": "High attendance anticipated due to Campus Tech Fest.",
            "assumptions": "Special event crowd spike behavior matched historical Tech Fest records.",
            "uncertainty": "External visitors may alter consumption slightly.",
            "suggested_action": "Prepare initial batch of 800 meals, cook remainder dynamically during peak lunch hour.",
            "evidence": '["Expected attendance: 1050", "Tech Fest Event"]',
            "waste_risk": "Low",
            "final_decision": "MODIFY",
            "final_quantity": 1000,
            "rejection_reason": "Kitchen capacity capped at 1000 meals."
        }
    ]

    for rec in recs:
        db.add(Recommendation(**rec))

def reset_demo_database(db: Session):
    db.query(CanteenRecord).filter(CanteenRecord.is_demo.is_(True)).delete()

    demo_records = generate_synthetic_demo_records(100)
    for r in demo_records:
        db.add(CanteenRecord(**r))
    
    seed_recommendations(db)
    db.commit()
    return {"message": "Refreshed 100 synthetic records. Saved manager decisions and entered records were preserved.", "record_count": db.query(CanteenRecord).count()}
