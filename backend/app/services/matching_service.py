"""
Doctor Matching Service — rule-based matching of patients to doctors.
Matches on specialty (from LLM output) and patient location preference.
No ML training needed — pure rule-based filtering and ranking.
"""

from typing import List, Optional
from sqlalchemy.orm import Session

from ..models.doctor_profile import DoctorProfile


def match_doctors(
    db: Session,
    specialty: str,
    patient_location: Optional[str] = None,
    limit: int = 10,
) -> List[DoctorProfile]:
    """
    Return ranked list of doctors matching the given specialty and location.
    Ranking priority:
    1. Same specialty + same city (exact match)
    2. Same specialty + same region (partial match)
    3. Same specialty (any location)
    4. General Medicine as fallback
    """
    query = db.query(DoctorProfile).filter(
        DoctorProfile.available == True
    )

    # Normalize specialty
    specialty_norm = specialty.strip().lower()

    # Get all available doctors matching specialty
    specialty_matches = query.filter(
        DoctorProfile.specialty.ilike(f"%{specialty_norm}%")
    ).all()

    if not specialty_matches:
        # Fallback to General Medicine
        specialty_matches = query.filter(
            DoctorProfile.specialty.ilike("%general medicine%")
        ).all()

    if not specialty_matches:
        # Last resort: any available doctor
        specialty_matches = query.limit(limit).all()

    if not patient_location:
        return specialty_matches[:limit]

    # Rank by location match
    patient_location_norm = patient_location.strip().lower()

    exact_matches = []
    partial_matches = []
    other_matches = []

    for doctor in specialty_matches:
        doc_location = (doctor.location or "").strip().lower()
        if doc_location == patient_location_norm:
            exact_matches.append(doctor)
        elif (
            patient_location_norm in doc_location
            or doc_location in patient_location_norm
            or _city_overlap(patient_location_norm, doc_location)
        ):
            partial_matches.append(doctor)
        else:
            other_matches.append(doctor)

    ranked = exact_matches + partial_matches + other_matches
    return ranked[:limit]


def _city_overlap(loc1: str, loc2: str) -> bool:
    """Check if any word in loc1 appears in loc2 (city-level match)."""
    words1 = set(loc1.split())
    words2 = set(loc2.split())
    return bool(words1 & words2)


def get_all_specialties() -> List[str]:
    return [
        "General Medicine", "Cardiology", "Dermatology", "Orthopedics",
        "Neurology", "Psychiatry", "Gynecology", "Pediatrics",
        "Endocrinology", "Gastroenterology", "Pulmonology", "Nephrology",
        "Ophthalmology", "ENT", "Oncology"
    ]
