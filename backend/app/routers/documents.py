import os
import uuid
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.config import settings
from app.database import get_db
from app.models import EvidenceSource, StartupDocument, User
from app.routers.startups import get_owned_startup
from app.schemas import DocumentOut
from app.services.document_processor import chunk_text, extract_text_from_file

router = APIRouter(prefix="/api/documents", tags=["Documents"])


@router.post("/{startup_id}/upload", response_model=DocumentOut)
async def upload_document(
    startup_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = get_owned_startup(db, startup_id, current_user)

    safe_name = f"{startup.id}_{uuid.uuid4().hex[:8]}_{os.path.basename(file.filename or 'upload.txt')}"
    dest_path = os.path.join(settings.upload_dir, safe_name)

    content = await file.read()
    if len(content) > 15 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File exceeds 15MB limit")

    with open(dest_path, "wb") as f:
        f.write(content)

    try:
        extracted_text, file_type, warnings = extract_text_from_file(
            dest_path, file.filename or "upload.txt"
        )
    except ValueError as exc:
        os.remove(dest_path)
        raise HTTPException(status_code=400, detail=str(exc))

    chunks = chunk_text(extracted_text)
    doc = StartupDocument(
        startup_id=startup.id,
        filename=file.filename or "upload.txt",
        file_type=file_type,
        file_path=dest_path,
        extracted_text=extracted_text,
        char_count=len(extracted_text),
        chunk_count=len(chunks),
        sanitized_warnings=warnings,
    )
    db.add(doc)
    db.commit()
    db.refresh(doc)

    # Register in Evidence Explorer
    ev = EvidenceSource(
        startup_id=startup.id,
        title=f"Uploaded Document: {doc.filename}",
        source_type="uploaded_document",
        excerpt=extracted_text[:450],
        evidence_strength="Limited evidence",
        document_id=doc.id,
    )
    db.add(ev)
    db.commit()

    return doc


@router.get("/{startup_id}", response_model=list[DocumentOut])
def list_documents(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    return (
        db.query(StartupDocument)
        .filter(StartupDocument.startup_id == startup_id)
        .order_by(StartupDocument.created_at.desc())
        .all()
    )
