import os
import uuid
import logging
from pathlib import Path
from typing import List

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.user import User
from ..models.patient_profile import PatientProfile
from ..models.case import Case, CaseStatus
from ..schemas.cases import CaseCreate, CaseOut, CaseSummary
from ..services import llm_service, ocr_service
from ..auth.jwt import require_patient

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/cases", tags=["cases"])

UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
ALLOWED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg", ".bmp", ".tiff", ".tif"}


@router.post("/", response_model=CaseOut, status_code=201)
async def create_case(
    payload: CaseCreate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(require_patient),
    db: Session = Depends(get_db),
):
    """Create a new case. LLM processing happens synchronously."""
    profile = db.query(PatientProfile).filter(PatientProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Patient profile not found")

    case = Case(
        patient_id=profile.id,
        chief_complaint=payload.chief_complaint,
        symptoms=payload.symptoms,
        symptom_duration=payload.symptom_duration,
        medical_history=payload.medical_history,
        current_medicines=payload.current_medicines,
        allergies=payload.allergies,
        additional_notes=payload.additional_notes,
        status=CaseStatus.processing,
    )
    db.add(case)
    db.commit()
    db.refresh(case)

    # Run LLM processing
    _process_case_with_llm(db, case)

    db.refresh(case)
    return case


@router.post("/{case_id}/upload-document", response_model=CaseOut)
async def upload_document(
    case_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(require_patient),
    db: Session = Depends(get_db),
):
    """Upload a prescription/report document and run OCR on it."""
    profile = db.query(PatientProfile).filter(PatientProfile.user_id == current_user.id).first()
    case = db.query(Case).filter(Case.id == case_id, Case.patient_id == profile.id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")

    # Validate file type
    suffix = Path(file.filename).suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"File type not allowed. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    # Save file securely (use UUID as filename to prevent path traversal)
    upload_dir = Path(UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)
    safe_name = f"{uuid.uuid4().hex}{suffix}"
    file_path = upload_dir / safe_name

    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)

    # Run OCR
    ocr_text = ocr_service.extract_text_from_file(str(file_path))

    case.document_path = str(file_path)
    case.document_filename = file.filename
    case.ocr_text = ocr_text
    case.status = CaseStatus.processing
    db.commit()

    # Re-process with LLM (now includes OCR text)
    _process_case_with_llm(db, case)

    db.refresh(case)
    return case


@router.get("/", response_model=List[CaseSummary])
def list_my_cases(
    current_user: User = Depends(require_patient),
    db: Session = Depends(get_db),
):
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


@router.get("/{case_id}", response_model=CaseOut)
def get_case(
    case_id: int,
    current_user: User = Depends(require_patient),
    db: Session = Depends(get_db),
):
    profile = db.query(PatientProfile).filter(PatientProfile.user_id == current_user.id).first()
    case = db.query(Case).filter(Case.id == case_id, Case.patient_id == profile.id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")
    return case


def _process_case_with_llm(db: Session, case: Case):
    """Run LLM case structuring. Mutates the case object and commits."""
    intake_data = {
        "chief_complaint": case.chief_complaint,
        "symptoms": case.symptoms,
        "symptom_duration": case.symptom_duration,
        "medical_history": case.medical_history,
        "current_medicines": case.current_medicines,
        "allergies": case.allergies,
        "additional_notes": case.additional_notes,
    }

    try:
        result = llm_service.structure_case(intake_data, case.ocr_text or "")
        summary_data = result["data"]

        case.llm_summary = summary_data
        case.suggested_specialty = summary_data.get("suggested_specialty", "General Medicine")
        case.urgency_flag = bool(summary_data.get("urgency_flag", False))
        case.urgency_reason = summary_data.get("urgency_reason", "")
        case.llm_error = not result["success"]
        case.status = CaseStatus.completed
    except Exception as e:
        logger.error(f"LLM processing failed for case {case.id}: {e}")
        case.llm_error = True
        case.status = CaseStatus.error

    db.commit()
