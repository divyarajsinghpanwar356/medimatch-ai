from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from ..database import get_db
from ..models.doctor_profile import DoctorProfile
from ..schemas.profiles import DoctorProfileOut, DoctorProfileCreate
from ..auth.jwt import get_current_user, require_doctor
from ..models.user import User
from ..services.matching_service import get_all_specialties

router = APIRouter(prefix="/doctors", tags=["doctors"])


@router.get("/", response_model=List[DoctorProfileOut])
def list_doctors(
    specialty: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    available: Optional[bool] = Query(None),
    db: Session = Depends(get_db),
):
    """List/filter doctors by specialty, location, availability."""
    query = db.query(DoctorProfile)
    if specialty:
        query = query.filter(DoctorProfile.specialty.ilike(f"%{specialty}%"))
    if location:
        query = query.filter(DoctorProfile.location.ilike(f"%{location}%"))
    if available is not None:
        query = query.filter(DoctorProfile.available == available)
    return query.all()


@router.get("/specialties")
def list_specialties():
    return {"specialties": get_all_specialties()}


@router.get("/{doctor_id}", response_model=DoctorProfileOut)
def get_doctor(doctor_id: int, db: Session = Depends(get_db)):
    doctor = db.query(DoctorProfile).filter(DoctorProfile.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor


@router.get("/profile/me", response_model=DoctorProfileOut)
def get_my_doctor_profile(
    current_user: User = Depends(require_doctor),
    db: Session = Depends(get_db),
):
    profile = db.query(DoctorProfile).filter(DoctorProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.put("/profile/me", response_model=DoctorProfileOut)
def update_my_doctor_profile(
    payload: DoctorProfileCreate,
    current_user: User = Depends(require_doctor),
    db: Session = Depends(get_db),
):
    profile = db.query(DoctorProfile).filter(DoctorProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)
    db.commit()
    db.refresh(profile)
    return profile
