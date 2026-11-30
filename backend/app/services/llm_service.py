"""
LLM Service — wraps all Anthropic Claude API calls.

IMPORTANT: This service is a clinical documentation assistant only.
It organizes and summarizes patient information — it does NOT provide
diagnosis, prescription, or treatment recommendations.
"""

import os
import json
import logging
from typing import Optional, Dict, Any

import anthropic
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
MODEL = "claude-sonnet-4-5"
MAX_RETRIES = 3

SYSTEM_PROMPT = """You are a clinical documentation assistant integrated into MediMatch-AI. 
Your ONLY role is to ORGANIZE and SUMMARIZE patient-provided health information into a structured format 
to help a licensed doctor quickly understand the case.

STRICT RULES:
1. You MUST NOT provide any diagnosis, differential diagnosis, or medical diagnosis of any kind.
2. You MUST NOT prescribe or recommend any treatment, medication, or therapy.
3. You MUST NOT give medical advice of any kind.
4. You ONLY organize, structure, and summarize what the patient has already provided.
5. Always return strict JSON — no markdown, no preamble, no explanation outside JSON.

Your output helps doctors (not patients) read case information more efficiently. Always remind 
that only a licensed doctor makes medical decisions.
"""

CASE_STRUCTURING_PROMPT = """Analyze the following patient intake information and OCR-extracted document text. 
Organize it into a structured clinical documentation format.

Patient Intake Data:
{intake_data}

OCR Extracted Text from uploaded documents:
{ocr_text}

Return ONLY a valid JSON object with these exact fields (no markdown, no extra text):
{{
  "chief_complaint": "The primary reason for the visit in 1-2 sentences",
  "symptom_timeline": "Chronological description of when symptoms started and how they progressed",
  "relevant_history": "Summarized relevant medical history, past conditions, surgeries",
  "current_medications": "List of current medications extracted from intake and/or OCR",
  "allergies": "Known allergies",
  "suggested_specialty": "ONE of: General Medicine, Cardiology, Dermatology, Orthopedics, Neurology, Psychiatry, Gynecology, Pediatrics, Endocrinology, Gastroenterology, Pulmonology, Nephrology, Ophthalmology, ENT, Oncology",
  "specialty_reasoning": "Brief reason why this specialty was suggested",
  "urgency_flag": true or false,
  "urgency_level": "routine" or "urgent" or "emergency",
  "urgency_reason": "If urgency_flag is true, explain what symptoms triggered it. Empty string otherwise.",
  "doctor_summary": "A 3-5 sentence structured paragraph a doctor would read to quickly understand this case. Do NOT include diagnosis or treatment. Start with patient's chief complaint, include timeline, relevant history, and key findings from documents.",
  "key_findings_from_documents": "Bullet-point summary of important information found in uploaded documents via OCR. Empty string if no documents.",
  "disclaimer": "AI organizes information only. Only a licensed doctor makes medical decisions."
}}

Emergency/Red-Flag Detection: Set urgency_flag=true and urgency_level="emergency" if symptoms include ANY of:
- Chest pain or chest tightness
- Difficulty breathing or shortness of breath
- Signs of stroke (sudden numbness, confusion, vision loss, severe headache)
- Severe allergic reaction or anaphylaxis
- Uncontrolled bleeding
- Loss of consciousness or fainting
- Severe abdominal pain
- High fever with stiff neck (meningitis signs)
- Suicidal thoughts or severe psychiatric crisis
- Poisoning or overdose symptoms
"""


def _get_client() -> Optional[anthropic.Anthropic]:
    if not ANTHROPIC_API_KEY:
        logger.warning("ANTHROPIC_API_KEY not set — LLM features unavailable")
        return None
    return anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)


def structure_case(intake_data: Dict[str, Any], ocr_text: str = "") -> Dict[str, Any]:
    """
    Send patient intake data + OCR text to LLM and get back a structured case summary.
    Returns a dict with the structured case or an error fallback.
    """
    client = _get_client()
    if not client:
        return _fallback_summary("LLM service unavailable: ANTHROPIC_API_KEY not configured.")

    prompt = CASE_STRUCTURING_PROMPT.format(
        intake_data=json.dumps(intake_data, indent=2),
        ocr_text=ocr_text or "No documents uploaded.",
    )

    for attempt in range(1, MAX_RETRIES + 1):
        try:
            logger.info(f"LLM structure_case attempt {attempt}/{MAX_RETRIES}")
            response = client.messages.create(
                model=MODEL,
                max_tokens=2048,
                system=SYSTEM_PROMPT,
                messages=[{"role": "user", "content": prompt}],
            )

            raw_text = response.content[0].text.strip()

            # Strip any accidental markdown code fences
            if raw_text.startswith("```"):
                lines = raw_text.split("\n")
                raw_text = "\n".join(lines[1:-1]) if len(lines) > 2 else raw_text

            parsed = json.loads(raw_text)
            _validate_case_summary(parsed)
            logger.info("LLM case structuring succeeded")
            return {"success": True, "data": parsed}

        except json.JSONDecodeError as e:
            logger.warning(f"Attempt {attempt}: JSON parse error — {e}")
            if attempt == MAX_RETRIES:
                return _fallback_summary(f"LLM returned invalid JSON after {MAX_RETRIES} attempts.")
        except anthropic.APIError as e:
            logger.error(f"Attempt {attempt}: Anthropic API error — {e}")
            if attempt == MAX_RETRIES:
                return _fallback_summary(f"LLM API error: {str(e)}")
        except Exception as e:
            logger.error(f"Attempt {attempt}: Unexpected error — {e}")
            if attempt == MAX_RETRIES:
                return _fallback_summary(f"Unexpected LLM error: {str(e)}")

    return _fallback_summary("LLM failed after all retries.")


def _validate_case_summary(data: Dict[str, Any]) -> None:
    """Validate required fields are present in LLM response."""
    required_fields = [
        "chief_complaint", "suggested_specialty", "urgency_flag",
        "urgency_level", "doctor_summary"
    ]
    missing = [f for f in required_fields if f not in data]
    if missing:
        raise ValueError(f"LLM response missing required fields: {missing}")

    # Ensure urgency_flag is boolean
    if not isinstance(data.get("urgency_flag"), bool):
        data["urgency_flag"] = str(data.get("urgency_flag", "false")).lower() == "true"

    # Normalize specialty to valid list
    valid_specialties = [
        "General Medicine", "Cardiology", "Dermatology", "Orthopedics",
        "Neurology", "Psychiatry", "Gynecology", "Pediatrics",
        "Endocrinology", "Gastroenterology", "Pulmonology", "Nephrology",
        "Ophthalmology", "ENT", "Oncology"
    ]
    if data.get("suggested_specialty") not in valid_specialties:
        data["suggested_specialty"] = "General Medicine"


def _fallback_summary(error_msg: str) -> Dict[str, Any]:
    """Return a graceful fallback when LLM is unavailable."""
    return {
        "success": False,
        "error": error_msg,
        "data": {
            "chief_complaint": "Unable to process — please review raw intake data",
            "symptom_timeline": "",
            "relevant_history": "",
            "current_medications": "",
            "allergies": "",
            "suggested_specialty": "General Medicine",
            "specialty_reasoning": "Default assignment due to processing error",
            "urgency_flag": False,
            "urgency_level": "routine",
            "urgency_reason": "",
            "doctor_summary": "AI processing was unavailable. Please review the raw patient intake data directly.",
            "key_findings_from_documents": "",
            "disclaimer": "AI organizes information only. Only a licensed doctor makes medical decisions.",
        },
    }
