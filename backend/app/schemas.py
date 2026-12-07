from datetime import date as calendar_date

from pydantic import BaseModel, Field, field_validator, model_validator, ConfigDict
from typing import Optional, List, Dict, Any

class CanteenRecordCreate(BaseModel):
    date: str
    day_of_week: Optional[str] = None
    attendance: int = Field(..., ge=0, description="Expected or actual attendance")
    meals_prepared: int = Field(..., ge=0, description="Total meals cooked/prepared")
    meals_served: int = Field(..., ge=0, description="Total meals actually consumed/served")
    menu: str
    special_event: str = "No"

    @model_validator(mode="after")
    def validate_record(self):
        try:
            day = calendar_date.fromisoformat(self.date)
        except ValueError:
            raise ValueError("Use a valid date in YYYY-MM-DD format.") from None
        if day.isoformat() != self.date:
            raise ValueError("Use a valid date in YYYY-MM-DD format.")
        weekday = ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")[day.weekday()]
        if self.day_of_week and self.day_of_week.strip().lower() != weekday.lower():
            raise ValueError(f"{self.date} falls on {weekday}.")
        self.day_of_week = weekday
        if self.meals_served > self.meals_prepared:
            raise ValueError(f"Meals served ({self.meals_served}) cannot exceed meals prepared ({self.meals_prepared}).")
        return self

class ImportedCanteenRecord(CanteenRecordCreate):
    is_demo: bool = False


class CanteenRecordResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    date: str
    day_of_week: str
    attendance: int
    meals_prepared: int
    meals_served: int
    meals_wasted: int
    waste_percentage: float
    menu: str
    special_event: str
    is_demo: bool

class PredictRequest(BaseModel):
    expected_attendance: int = Field(..., ge=0)
    day_of_week: str
    menu: str
    historical_avg_attendance: Optional[int] = Field(default=None, gt=0)
    historical_avg_served: Optional[int] = Field(default=None, ge=0)
    historical_avg_waste: Optional[float] = Field(default=None, ge=0)
    safety_buffer: float = Field(default=5.0, ge=0.0, le=20.0)
    special_event: str = "No"
    weather: Optional[str] = "Clear"

class DecisionRequest(BaseModel):
    decision: str  # ACCEPT, MODIFY, REJECT
    final_quantity: Optional[int] = Field(default=None, ge=0)
    rejection_reason: Optional[str] = None

    @model_validator(mode="after")
    def require_modified_quantity(self):
        if self.decision == "MODIFY" and self.final_quantity is None:
            raise ValueError("A modified plan requires a final meal quantity.")
        return self

    @field_validator("decision")
    def validate_decision(cls, v):
        if v not in ["ACCEPT", "MODIFY", "REJECT"]:
            raise ValueError("Decision must be ACCEPT, MODIFY, or REJECT")
        return v

class WasteQueryRequest(BaseModel):
    query: str
