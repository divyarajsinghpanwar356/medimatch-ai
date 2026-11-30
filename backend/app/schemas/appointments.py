from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AppointmentCreate(BaseModel):
    case_id: int
    doctor_id: int
    preferred_date: Optional[str] = None
    patient_notes: Optional[str] = None


class AppointmentUpdate(BaseModel):
    status: str  # confirmed / cancelled / completed
    doctor_notes: Optional[str] = None


class AppointmentOut(BaseModel):
    id: int
    case_id: int
    patient_id: int
    doctor_id: int
    status: str
    preferred_date: Optional[str] = None
    patient_notes: Optional[str] = None
    doctor_notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
