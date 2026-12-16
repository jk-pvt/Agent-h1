from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.adapter import AIRuntimeUnavailableError
from app.ai.orchestrator import CentralOrchestrator
from app.auth import get_current_user
from app.database import get_db
from app.models import InvestorFeedback, User
from app.routers.startups import get_owned_startup
from app.schemas import InvestorFeedbackOut, InvestorFeedbackRequest

router = APIRouter(prefix="/api/investors", tags=["Investor Intelligence"])


@router.post("/{startup_id}/analyze", response_model=InvestorFeedbackOut)
def analyze_investor_feedback(
    startup_id: int,
    payload: InvestorFeedbackRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = get_owned_startup(db, startup_id, current_user)
    orchestrator = CentralOrchestrator(db)
    try:
        return orchestrator.analyze_investor_feedback(
            startup, payload.investor_name, payload.raw_feedback
        )
    except AIRuntimeUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Investor analysis failed: {exc}")


@router.get("/{startup_id}", response_model=list[InvestorFeedbackOut])
def list_investor_feedback(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    return (
        db.query(InvestorFeedback)
        .filter(InvestorFeedback.startup_id == startup_id)
        .order_by(InvestorFeedback.created_at.desc())
        .all()
    )
