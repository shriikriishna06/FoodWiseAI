from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean
from datetime import datetime
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    role = Column(String, default="College Canteen Manager")

class CanteenRecord(Base):
    __tablename__ = "canteen_records"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(String, index=True, nullable=False)  # YYYY-MM-DD
    day_of_week = Column(String, nullable=False)      # Monday, Tuesday...
    attendance = Column(Integer, nullable=False)
    meals_prepared = Column(Integer, nullable=False)
    meals_served = Column(Integer, nullable=False)
    meals_wasted = Column(Integer, nullable=False)
    menu = Column(Text, nullable=False)
    special_event = Column(String, default="No")      # Yes/No or Event Name
    is_demo = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(String, index=True, nullable=False)
    day_of_week = Column(String, nullable=True)
    menu = Column(Text, nullable=True)
    special_event = Column(String, default="No")
    expected_attendance = Column(Integer, nullable=False)
    estimated_consumption = Column(Integer, nullable=False)
    recommended_preparation = Column(Integer, nullable=False)
    expected_surplus = Column(Integer, nullable=False)
    safety_buffer = Column(Float, default=5.0)
    explanation = Column(Text, nullable=False)
    assumptions = Column(Text, nullable=True)
    uncertainty = Column(Text, nullable=True)
    suggested_action = Column(Text, nullable=True)
    evidence = Column(Text, nullable=True)
    is_granite_powered = Column(Boolean, default=False)
    granite_model = Column(String, nullable=True)
    waste_risk = Column(String, default="Low") # Low, Moderate, High
    final_decision = Column(String, default="PENDING") # PENDING, ACCEPT, MODIFY, REJECT
    final_quantity = Column(Integer, nullable=True)
    rejection_reason = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
