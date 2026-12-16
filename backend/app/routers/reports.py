from fastapi import APIRouter, Depends
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import User
from app.routers.startups import get_owned_startup
from app.services.pdf_report import generate_startup_pdf_report

router = APIRouter(prefix="/api/reports", tags=["Reports"])


@router.get("/{startup_id}/pdf")
def download_pdf_report(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = get_owned_startup(db, startup_id, current_user)
    pdf_bytes = generate_startup_pdf_report(db, startup)
    safe_filename = f"foundermind_{startup.name.lower().replace(' ', '_')}_report.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{safe_filename}"'},
    )
