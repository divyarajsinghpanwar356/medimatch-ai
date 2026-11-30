from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Any, Dict

from ..database import get_db
from ..models.user import User
from ..models.doctor_profile import DoctorProfile
from ..models.case import Case
from ..models.consent import Consent
from ..models.patient_profile import PatientProfile
from ..auth.jwt import require_doctor

router = APIRouter(prefix="/doctor-portal", tags=["doctor-portal"])


@router.get("/cases")
def get_assigned_cases(
    current_user: User = Depends(require_doctor),
    db: Session = Depends(get_db),
) -> List[Dict[str, Any]]:
    """
    Return all cases where patient has consented to share with this doctor.
    Returns structured case summaries (not raw unstructured data).
    """
    profile = db.query(DoctorProfile).filter(DoctorProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Doctor profile not found")

    # Get consented cases
    consents = db.query(Consent).filter(Consent.doctor_id == profile.id).all()
    case_ids = [c.case_id for c in consents]

    if not case_ids:
        return []

    cases = db.query(Case).filter(Case.id.in_(case_ids)).order_by(Case.created_at.desc()).all()

    result = []
    for case in cases:
        patient = db.query(PatientProfile).filter(PatientProfile.id == case.patient_id).first()
        result.append({
            "case_id": case.id,
            "patient_name": patient.name if patient else "Unknown",
            "patient_location": patient.location if patient else None,
            "chief_complaint": case.chief_complaint,
            "suggested_specialty": case.suggested_specialty,
            "urgency_flag": case.urgency_flag,
            "urgency_reason": case.urgency_reason,
            "status": case.status,
            "llm_summary": case.llm_summary,
            "ocr_extracted": bool(case.ocr_text),
            "created_at": case.created_at.isoformat(),
        })

    return result


@router.get("/cases/{case_id}")
def get_case_detail(
    case_id: int,
    current_user: User = Depends(require_doctor),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """Get full structured case details for a specific case (consent required)."""
    profile = db.query(DoctorProfile).filter(DoctorProfile.user_id == current_user.id).first()

    # Verify consent
    consent = db.query(Consent).filter(
        Consent.case_id == case_id,
        Consent.doctor_id == profile.id
    ).first()
    if not consent:
        raise HTTPException(status_code=403, detail="No consent granted for this case")

    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")

    patient = db.query(PatientProfile).filter(PatientProfile.id == case.patient_id).first()

    return {
        "case_id": case.id,
        "patient_name": patient.name if patient else "Unknown",
        "patient_dob": str(patient.dob) if patient and patient.dob else None,
        "patient_gender": patient.gender if patient else None,
        "patient_blood_group": patient.blood_group if patient else None,
        "patient_location": patient.location if patient else None,
        "chief_complaint": case.chief_complaint,
        "symptoms": case.symptoms,
        "symptom_duration": case.symptom_duration,
        "medical_history": case.medical_history,
        "current_medicines": case.current_medicines,
        "allergies": case.allergies,
        "additional_notes": case.additional_notes,
        "document_uploaded": bool(case.document_path),
        "document_filename": case.document_filename,
        "ocr_text": case.ocr_text,
        "llm_summary": case.llm_summary,
        "suggested_specialty": case.suggested_specialty,
        "urgency_flag": case.urgency_flag,
        "urgency_reason": case.urgency_reason,
        "llm_error": case.llm_error,
        "created_at": case.created_at.isoformat(),
        "consent_granted_at": consent.granted_at.isoformat(),
    }


@router.get("/stats")
def get_doctor_stats(
    current_user: User = Depends(require_doctor),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """Quick dashboard stats for the logged-in doctor."""
    from ..models.appointment import Appointment, AppointmentStatus
    profile = db.query(DoctorProfile).filter(DoctorProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Doctor profile not found")

    total_consents = db.query(Consent).filter(Consent.doctor_id == profile.id).count()
    pending_appointments = db.query(Appointment).filter(
        Appointment.doctor_id == profile.id,
        Appointment.status == AppointmentStatus.pending
    ).count()
    confirmed_appointments = db.query(Appointment).filter(
        Appointment.doctor_id == profile.id,
        Appointment.status == AppointmentStatus.confirmed
    ).count()

    return {
        "total_cases": total_consents,
        "pending_appointments": pending_appointments,
        "confirmed_appointments": confirmed_appointments,
    }
