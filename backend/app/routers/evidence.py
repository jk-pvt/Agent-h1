from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import EvidenceSource, User
from app.routers.startups import get_owned_startup
from app.schemas import EvidenceSourceOut

router = APIRouter(prefix="/api/evidence", tags=["Evidence Explorer"])


@router.get("/{startup_id}", response_model=list[EvidenceSourceOut])
def list_evidence(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    return (
        db.query(EvidenceSource)
        .filter(EvidenceSource.startup_id == startup_id)
        .order_by(EvidenceSource.retrieved_at.desc())
        .all()
    )
