from datetime import datetime, timezone
from typing import List, Optional
from uuid import UUID
import pymupdf as fitz
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, desc

from app.db.database import get_db
from app.models.document import NoticeDocument
from app.schemas.user import UserResponse, UserRole
from app.schemas.document import (
    DocumentCreate,
    DocumentResponse,
    DocumentPreviewResponse,
    DocumentStatus,
    TargetAudience,
    SenderInfo,
)
from app.services.storage import storage_service
from app.services.ocr_pipeline import ocr_pipeline
from app.services.gemini_extractor import gemini_extractor
from app.api.v1.auth import require_role

router = APIRouter()

ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_CONTENT_TYPES = {
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
}
MAX_UPLOAD_SIZE_BYTES = 20 * 1024 * 1024  # 20 MB


def _validate_upload_file(file: UploadFile, file_bytes: bytes) -> str:
    """Validate uploaded file extension, MIME type, and size (max 20 MB)."""
    if not file_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    if len(file_bytes) > MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_CONTENT_TOO_LARGE,
            detail="File size exceeds the 20 MB limit.",
        )

    filename = (file.filename or "").lower()
    ext = f".{filename.rsplit('.', 1)[-1]}" if "." in filename else ""
    content_type = (file.content_type or "").lower()

    if ext not in ALLOWED_EXTENSIONS and content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Allowed formats: PDF, JPEG, PNG, WEBP.",
        )

    return ext


def _ocr_scanned_pdf(pdf_bytes: bytes) -> str:
    """Render each PDF page as an image and run OpenCV + Tesseract OCR."""
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    page_texts: List[str] = []
    for page in doc:
        pix = page.get_pixmap(dpi=200)
        img_bytes = pix.tobytes("png")
        preprocessed = ocr_pipeline.preprocess_image_for_ocr(img_bytes)
        text = ocr_pipeline.extract_text_with_tesseract(preprocessed)
        if text:
            page_texts.append(text)
    return "\n\n".join(page_texts).strip()


def _to_naive_utc(dt: Optional[datetime]) -> Optional[datetime]:
    """Convert timezone-aware datetime to naive UTC for PostgreSQL TIMESTAMP columns."""
    if dt is None:
        return None
    if dt.tzinfo is not None:
        return dt.astimezone(timezone.utc).replace(tzinfo=None)
    return dt


@router.post("/process-preview", response_model=DocumentPreviewResponse)
async def process_document_preview(
    file: UploadFile = File(...),
    current_user: UserResponse = Depends(
        require_role([UserRole.CR, UserRole.FACULTY, UserRole.OFFICIAL, UserRole.ADMIN])
    ),
):
    """
    In-flight upload endpoint:
    Validates file, saves to object storage (R2/S3 or local fallback),
    runs OCR/PDF parser + Gemini extraction, and returns a preview before DB persistence.
    """
    file_bytes = await file.read()
    ext = _validate_upload_file(file, file_bytes)

    # Save to storage (S3 / R2 or local fallback)
    file.file.seek(0)
    file_url = await storage_service.save_file(file)

    extracted_text = ""
    engine_used = "PyMuPDF"

    is_pdf = ext == ".pdf" or (file.content_type or "").lower() == "application/pdf"
    if is_pdf:
        extracted_text, is_scanned = ocr_pipeline.extract_text_from_pdf_bytes(file_bytes)
        if is_scanned:
            try:
                ocr_text = _ocr_scanned_pdf(file_bytes)
                if ocr_text:
                    extracted_text = ocr_text
                engine_used = "PyMuPDF + Tesseract OCR"
            except Exception:
                engine_used = "PyMuPDF (OCR unavailable)"
    else:
        preprocessed = ocr_pipeline.preprocess_image_for_ocr(file_bytes)
        extracted_text = ocr_pipeline.extract_text_with_tesseract(preprocessed)
        engine_used = "OpenCV + Tesseract OCR"

    if not extracted_text:
        extracted_text = "Notice text could not be extracted automatically."

    # Run Gemini Structured Extraction (with heuristic fallback)
    metadata = await gemini_extractor.extract_structured_metadata(extracted_text)

    return DocumentPreviewResponse(
        title=metadata.get("title") or (file.filename or "Untitled Notice"),
        category=metadata.get("category") or "Academic",
        subCategory=metadata.get("subCategory"),
        department=metadata.get("department") or "All",
        targetAudience=TargetAudience(**(metadata.get("targetAudience") or {})),
        sender=SenderInfo(**(metadata.get("sender") or {"office": "University Administration"})),
        publishedDate=metadata.get("publishedDate"),
        deadlines=metadata.get("deadlines") or [],
        extractedText=extracted_text,
        confidenceScore=metadata.get("confidenceScore", 0.85),
        fileUrl=file_url,
        ocrEngineUsed=engine_used,
    )


@router.post("/confirm", response_model=DocumentResponse)
async def confirm_document(
    doc_in: DocumentCreate,
    current_user: UserResponse = Depends(
        require_role([UserRole.CR, UserRole.FACULTY, UserRole.OFFICIAL, UserRole.ADMIN])
    ),
    db: AsyncSession = Depends(get_db),
):
    """Save verified notice to PostgreSQL database and publish to archive."""
    verified_by = current_user.id if doc_in.status == DocumentStatus.APPROVED else None

    db_doc = NoticeDocument(
        title=doc_in.title,
        category=doc_in.category,
        sub_category=doc_in.sub_category,
        department=doc_in.department,
        published_date=_to_naive_utc(doc_in.published_date),
        status=doc_in.status.value,
        source_type=doc_in.source_type.value,
        file_url=doc_in.file_url,
        thumbnail_url=doc_in.thumbnail_url,
        extracted_text=doc_in.extracted_text,
        confidence_score=doc_in.confidence_score,
        notice_metadata=doc_in.notice_metadata,
        uploader_id=current_user.id,
        verified_by=verified_by,
    )

    db.add(db_doc)
    await db.commit()
    await db.refresh(db_doc)

    return DocumentResponse.model_validate(db_doc)


@router.get("/", response_model=List[DocumentResponse])
async def list_documents(
    q: Optional[str] = Query(None, description="Search query"),
    category: Optional[str] = Query(None, description="Filter by category"),
    department: Optional[str] = Query(None, description="Filter by department"),
    status: DocumentStatus = DocumentStatus.APPROVED,
    skip: int = 0,
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
):
    """Search and browse approved notices in PostgreSQL with filtering."""
    query = select(NoticeDocument).where(NoticeDocument.status == status.value)

    if category:
        query = query.where(NoticeDocument.category == category)
    if department and department != "All":
        query = query.where(
            or_(NoticeDocument.department == department, NoticeDocument.department == "All")
        )

    if q:
        query = query.where(
            or_(
                NoticeDocument.title.ilike(f"%{q}%"),
                NoticeDocument.extracted_text.ilike(f"%{q}%"),
            )
        )

    query = query.order_by(desc(NoticeDocument.created_at)).offset(skip).limit(limit)
    result = await db.execute(query)
    docs = result.scalars().all()

    return [DocumentResponse.model_validate(doc) for doc in docs]


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    """Retrieve full notice details by UUID."""
    result = await db.execute(select(NoticeDocument).where(NoticeDocument.id == document_id))
    doc = result.scalar_one_or_none()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")

    return DocumentResponse.model_validate(doc)
