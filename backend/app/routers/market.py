from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.adapter import AIRuntimeUnavailableError
from app.ai.orchestrator import CentralOrchestrator
from app.auth import get_current_user
from app.database import get_db
from app.models import Competitor, MarketFinding, User
from app.routers.startups import get_owned_startup
from app.schemas import CompetitorOut, MarketFindingOut

router = APIRouter(prefix="/api/market", tags=["Market Intelligence"])


@router.post("/{startup_id}/analyze")
def analyze_market(
    startup_id: int,
    model: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = get_owned_startup(db, startup_id, current_user)
    orchestrator = CentralOrchestrator(db, model_override=model)
    try:
        res = orchestrator.run_market_analysis(startup)
    except AIRuntimeUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Market analysis failed: {exc}")

    return {
        "workflow_uid": res["workflow_uid"],
        "model_used": res["model_used"],
        "findings": [MarketFindingOut.model_validate(f) for f in res["findings"]],
        "competitors": [CompetitorOut.model_validate(c) for c in res["competitors"]],
        "opportunity_hypotheses": res["opportunity_hypotheses"],
        "research_limitations": res["research_limitations"],
    }


@router.get("/{startup_id}/findings", response_model=list[MarketFindingOut])
def list_findings(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    return (
        db.query(MarketFinding)
        .filter(MarketFinding.startup_id == startup_id)
        .order_by(MarketFinding.id.asc())
        .all()
    )


@router.get("/{startup_id}/competitors", response_model=list[CompetitorOut])
def list_competitors(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    return (
        db.query(Competitor)
        .filter(Competitor.startup_id == startup_id)
        .order_by(Competitor.id.asc())
        .all()
    )
