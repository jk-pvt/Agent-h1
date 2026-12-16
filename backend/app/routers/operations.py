from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.adapter import AIRuntimeUnavailableError
from app.ai.orchestrator import CentralOrchestrator
from app.auth import get_current_user
from app.database import get_db
from app.models import Commitment, Meeting, User
from app.routers.startups import get_owned_startup
from app.schemas import CommitmentOut, MeetingAnalyzeRequest, MeetingOut

router = APIRouter(prefix="/api/operations", tags=["Founder Operations"])


@router.post("/{startup_id}/meetings", response_model=MeetingOut)
def analyze_meeting(
    startup_id: int,
    payload: MeetingAnalyzeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = get_owned_startup(db, startup_id, current_user)
    orchestrator = CentralOrchestrator(db)
    try:
        return orchestrator.analyze_meeting(startup, payload.title, payload.transcript)
    except AIRuntimeUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Meeting analysis failed: {exc}")


@router.get("/{startup_id}/meetings", response_model=list[MeetingOut])
def list_meetings(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    return (
        db.query(Meeting)
        .filter(Meeting.startup_id == startup_id)
        .order_by(Meeting.created_at.desc())
        .all()
    )


@router.get("/{startup_id}/commitments", response_model=list[CommitmentOut])
def list_commitments(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    return (
        db.query(Commitment)
        .filter(Commitment.startup_id == startup_id)
        .order_by(Commitment.created_at.desc())
        .all()
    )
