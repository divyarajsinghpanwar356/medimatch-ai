from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models.user import User
from ..models.patient_profile import PatientProfile
from ..models.case import Case
from ..schemas.profiles import PatientProfileOut, PatientProfileUpdate
from ..schemas.cases import CaseSummary
from ..auth.jwt import require_patient

router = APIRouter(prefix="/patients", tags=["patients"])


@router.get("/profile", response_model=PatientProfileOut)
def get_profile(
    current_user: User = Depends(require_patient),
    db: Session = Depends(get_db),
):
    profile = db.query(PatientProfile).filter(PatientProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.put("/profile", response_model=PatientProfileOut)
def update_profile(
    payload: PatientProfileUpdate,
    current_user: User = Depends(require_patient),
    db: Session = Depends(get_db),
):
    profile = db.query(PatientProfile).filter(PatientProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)
    db.commit()
    db.refresh(profile)
    return profile


@router.get("/timeline", response_model=List[CaseSummary])
def get_timeline(
    current_user: User = Depends(require_patient),
    db: Session = Depends(get_db),
):
    """Return all cases for the logged-in patient, sorted newest first."""
    profile = db.query(PatientProfile).filter(PatientProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    cases = (
        db.query(Case)
        .filter(Case.patient_id == profile.id)
        .order_by(Case.created_at.desc())
        .all()
    )
    return cases
