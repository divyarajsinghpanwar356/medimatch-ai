from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from ..database import get_db
from ..models.doctor_profile import DoctorProfile
from ..schemas.profiles import DoctorProfileOut
from ..services.matching_service import match_doctors

router = APIRouter(prefix="/matching", tags=["matching"])


@router.get("/doctors", response_model=List[DoctorProfileOut])
def get_matched_doctors(
    specialty: str = Query(..., description="Specialty suggested by LLM"),
    location: Optional[str] = Query(None, description="Patient's preferred location"),
    db: Session = Depends(get_db),
):
    """Return ranked list of matching doctors for a given specialty and location."""
    doctors = match_doctors(db, specialty=specialty, patient_location=location)
    return doctors
