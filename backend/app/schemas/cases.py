from pydantic import BaseModel
from typing import Optional, Any, Dict
from datetime import datetime


class CaseCreate(BaseModel):
    chief_complaint: str
    symptoms: str
    symptom_duration: Optional[str] = None
    medical_history: Optional[str] = None
    current_medicines: Optional[str] = None
    allergies: Optional[str] = None
    additional_notes: Optional[str] = None


class CaseOut(BaseModel):
    id: int
    patient_id: int
    chief_complaint: str
    symptoms: str
    symptom_duration: Optional[str] = None
    medical_history: Optional[str] = None
    current_medicines: Optional[str] = None
    allergies: Optional[str] = None
    additional_notes: Optional[str] = None
    document_filename: Optional[str] = None
    ocr_text: Optional[str] = None
    llm_summary: Optional[Dict[str, Any]] = None
    suggested_specialty: Optional[str] = None
    urgency_flag: bool = False
    urgency_reason: Optional[str] = None
    llm_error: bool = False
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CaseSummary(BaseModel):
    """Compact case for list views"""
    id: int
    chief_complaint: str
    suggested_specialty: Optional[str] = None
    urgency_flag: bool = False
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
