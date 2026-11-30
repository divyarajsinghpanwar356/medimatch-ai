from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models.user import User
from ..models.patient_profile import PatientProfile
from ..models.case import Case
from ..models.appointment import Appointment, AppointmentStatus
from ..models.consent import Consent
from ..schemas.appointments import AppointmentCreate, AppointmentOut, AppointmentUpdate
from ..auth.jwt import require_patient, require_doctor

router = APIRouter(prefix="/appointments", tags=["appointments"])


@router.post("/", response_model=AppointmentOut, status_code=201)
def request_appointment(
    payload: AppointmentCreate,
    current_user: User = Depends(require_patient),
    db: Session = Depends(get_db),
):
    """Patient requests an appointment with a doctor for a case."""
    profile = db.query(PatientProfile).filter(PatientProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Patient profile not found")

    # Verify case belongs to patient
    case = db.query(Case).filter(Case.id == payload.case_id, Case.patient_id == profile.id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")

    # Create consent record (patient consents by requesting appointment)
    existing_consent = db.query(Consent).filter(
        Consent.case_id == payload.case_id,
        Consent.doctor_id == payload.doctor_id
    ).first()
    if not existing_consent:
        consent = Consent(case_id=payload.case_id, doctor_id=payload.doctor_id)
        db.add(consent)

    # Create appointment
    appointment = Appointment(
        case_id=payload.case_id,
        patient_id=profile.id,
        doctor_id=payload.doctor_id,
        preferred_date=payload.preferred_date,
        patient_notes=payload.patient_notes,
        status=AppointmentStatus.pending,
    )
    db.add(appointment)
    db.commit()
    db.refresh(appointment)
    return appointment


@router.get("/", response_model=List[AppointmentOut])
def list_appointments(
    current_user: User = Depends(require_patient),
    db: Session = Depends(get_db),
):
    """List all appointments for the logged-in patient."""
    profile = db.query(PatientProfile).filter(PatientProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return (
        db.query(Appointment)
        .filter(Appointment.patient_id == profile.id)
        .order_by(Appointment.created_at.desc())
        .all()
    )


@router.get("/doctor", response_model=List[AppointmentOut])
def list_doctor_appointments(
    current_user: User = Depends(require_doctor),
    db: Session = Depends(get_db),
):
    """List all appointments for the logged-in doctor."""
    from ..models.doctor_profile import DoctorProfile
    profile = db.query(DoctorProfile).filter(DoctorProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    return (
        db.query(Appointment)
        .filter(Appointment.doctor_id == profile.id)
        .order_by(Appointment.created_at.desc())
        .all()
    )


@router.put("/{appointment_id}", response_model=AppointmentOut)
def update_appointment(
    appointment_id: int,
    payload: AppointmentUpdate,
    current_user: User = Depends(require_doctor),
    db: Session = Depends(get_db),
):
    """Doctor confirms or cancels an appointment."""
    from ..models.doctor_profile import DoctorProfile
    profile = db.query(DoctorProfile).filter(DoctorProfile.user_id == current_user.id).first()

    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id,
        Appointment.doctor_id == profile.id
    ).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    if payload.status not in ("confirmed", "cancelled", "completed"):
        raise HTTPException(status_code=400, detail="Invalid status")

    appointment.status = payload.status
    if payload.doctor_notes:
        appointment.doctor_notes = payload.doctor_notes
    db.commit()
    db.refresh(appointment)
    return appointment
