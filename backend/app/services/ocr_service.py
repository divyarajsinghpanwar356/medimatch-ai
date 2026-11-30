"""
OCR Service — extracts text from uploaded prescription/report images and PDFs.
Uses pytesseract (Tesseract OCR) + pdf2image for PDF handling.
Degrades gracefully if Tesseract is not installed.
"""

import logging
import os
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)

# Try importing OCR deps — graceful fallback if not installed
try:
    import pytesseract
    from PIL import Image
    TESSERACT_AVAILABLE = True
    # Windows Tesseract default path
    tesseract_path = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
    if os.path.exists(tesseract_path):
        pytesseract.pytesseract.tesseract_cmd = tesseract_path
except ImportError:
    TESSERACT_AVAILABLE = False
    logger.warning("pytesseract or Pillow not installed — OCR unavailable")

try:
    from pdf2image import convert_from_path
    PDF2IMAGE_AVAILABLE = True
except ImportError:
    PDF2IMAGE_AVAILABLE = False
    logger.warning("pdf2image not installed — PDF OCR unavailable")


def extract_text_from_file(file_path: str) -> Optional[str]:
    """
    Extract text from an uploaded file (image or PDF).
    Returns extracted text string, or None if OCR is unavailable/fails.
    """
    if not TESSERACT_AVAILABLE:
        return "[OCR unavailable: Tesseract not installed. Install from https://github.com/UB-Mannheim/tesseract/wiki]"

    file_path_obj = Path(file_path)
    suffix = file_path_obj.suffix.lower()

    try:
        if suffix in [".pdf"]:
            return _extract_from_pdf(file_path)
        elif suffix in [".png", ".jpg", ".jpeg", ".bmp", ".tiff", ".tif", ".webp"]:
            return _extract_from_image(file_path)
        else:
            logger.warning(f"Unsupported file type for OCR: {suffix}")
            return f"[OCR not supported for file type: {suffix}]"
    except Exception as e:
        logger.error(f"OCR extraction failed for {file_path}: {e}")
        return f"[OCR failed: {str(e)}]"


def _extract_from_image(file_path: str) -> str:
    """Extract text from an image file using pytesseract."""
    image = Image.open(file_path)
    # Convert to RGB if needed (handles RGBA PNG etc)
    if image.mode not in ("RGB", "L"):
        image = image.convert("RGB")
    text = pytesseract.image_to_string(image, config="--psm 6")
    return text.strip()


def _extract_from_pdf(file_path: str) -> str:
    """Convert PDF pages to images then OCR each page."""
    if not PDF2IMAGE_AVAILABLE:
        return "[PDF OCR unavailable: pdf2image not installed. Run: pip install pdf2image]"

    pages = convert_from_path(file_path, dpi=200)
    all_text = []
    for i, page in enumerate(pages):
        page_text = pytesseract.image_to_string(page, config="--psm 6")
        if page_text.strip():
            all_text.append(f"--- Page {i+1} ---\n{page_text.strip()}")

    return "\n\n".join(all_text) if all_text else "[No text found in PDF]"


def is_ocr_available() -> bool:
    return TESSERACT_AVAILABLE
