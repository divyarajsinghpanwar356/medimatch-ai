from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime


class PatientProfileCreate(BaseModel):
    name: str
    dob: Optional[date] = None
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    emergency_contact: Optional[str] = None


class PatientProfileUpdate(PatientProfileCreate):
    pass


class PatientProfileOut(PatientProfileCreate):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class DoctorProfileCreate(BaseModel):
    name: str
    specialty: str
    location: str
    hospital: Optional[str] = None
    qualification: Optional[str] = None
    experience_years: Optional[int] = None
    bio: Optional[str] = None
    phone: Optional[str] = None
    available: Optional[bool] = True
    rating: Optional[str] = None
    consultation_fee: Optional[int] = None


class DoctorProfileOut(DoctorProfileCreate):
    id: int
    user_id: int

    class Config:
        from_attributes = True
