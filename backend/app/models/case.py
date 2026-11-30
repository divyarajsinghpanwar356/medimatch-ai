from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Boolean, JSON, Enum
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import enum

from ..database import Base


class CaseStatus(str, enum.Enum):
    pending = "pending"
    processing = "processing"
    completed = "completed"
    error = "error"


class Case(Base):
    __tablename__ = "cases"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patient_profiles.id"), nullable=False)

    # Raw intake fields
    chief_complaint = Column(Text, nullable=False)
    symptoms = Column(Text, nullable=False)
    symptom_duration = Column(String, nullable=True)
    medical_history = Column(Text, nullable=True)
    current_medicines = Column(Text, nullable=True)
    allergies = Column(Text, nullable=True)
    additional_notes = Column(Text, nullable=True)

    # Uploaded document
    document_path = Column(String, nullable=True)   # internal path (not exposed)
    document_filename = Column(String, nullable=True)
    ocr_text = Column(Text, nullable=True)

    # LLM outputs (stored as JSON)
    llm_summary = Column(JSON, nullable=True)       # full structured JSON from LLM
    suggested_specialty = Column(String, nullable=True)
    urgency_flag = Column(Boolean, default=False)
    urgency_reason = Column(Text, nullable=True)
    llm_error = Column(Boolean, default=False)

    status = Column(Enum(CaseStatus), default=CaseStatus.pending)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    patient = relationship("PatientProfile", back_populates="cases")
    appointments = relationship("Appointment", back_populates="case")
    consents = relationship("Consent", back_populates="case")
