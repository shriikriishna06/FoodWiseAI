from pydantic import BaseModel, Field, field_validator, model_validator, ConfigDict
from typing import Optional, List, Dict, Any

class CanteenRecordCreate(BaseModel):
    date: str
    day_of_week: str
    attendance: int = Field(..., ge=0, description="Expected or actual attendance")
    meals_prepared: int = Field(..., ge=0, description="Total meals cooked/prepared")
    meals_served: int = Field(..., ge=0, description="Total meals actually consumed/served")
    menu: str
    special_event: str = "No"

    @model_validator(mode="after")
    def validate_meals(self):
        if self.meals_served > self.meals_prepared:
            raise ValueError(f"Meals served ({self.meals_served}) cannot exceed meals prepared ({self.meals_prepared}).")
        return self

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
    historical_avg_attendance: Optional[int] = None
    historical_avg_served: Optional[int] = None
    historical_avg_waste: Optional[float] = None
    safety_buffer: float = Field(default=5.0, ge=0.0, le=20.0)
    special_event: str = "No"
    weather: Optional[str] = "Clear"

class DecisionRequest(BaseModel):
    decision: str  # ACCEPT, MODIFY, REJECT
    final_quantity: Optional[int] = None
    rejection_reason: Optional[str] = None

    @field_validator("decision")
    def validate_decision(cls, v):
        if v not in ["ACCEPT", "MODIFY", "REJECT"]:
            raise ValueError("Decision must be ACCEPT, MODIFY, or REJECT")
        return v

class WasteQueryRequest(BaseModel):
    query: str

class ChatMessage(BaseModel):
    role: str # user or assistant
    content: str

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = []
