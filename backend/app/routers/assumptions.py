from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.adapter import AIRuntimeUnavailableError
from app.ai.orchestrator import CentralOrchestrator
from app.auth import get_current_user
from app.database import get_db
from app.models import BusinessAssumption, BusinessRisk, User
from app.routers.startups import get_owned_startup
from app.schemas import AssumptionOut, RiskOut

router = APIRouter(prefix="/api/assumptions", tags=["Assumption Intelligence"])


@router.post("/{startup_id}/analyze")
def analyze_assumptions(
    startup_id: int,
    model: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = get_owned_startup(db, startup_id, current_user)
    orchestrator = CentralOrchestrator(db, model_override=model)
    try:
        res = orchestrator.run_assumption_analysis(startup)
    except AIRuntimeUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Assumption analysis failed: {exc}")

    return {
        "workflow_uid": res["workflow_uid"],
        "model_used": res["model_used"],
        "duration_seconds": res["duration_seconds"],
        "assumptions": [AssumptionOut.model_validate(a) for a in res["assumptions"]],
        "risks": [RiskOut.model_validate(r) for r in res["risks"]],
        "contradictions_detected": res["contradictions_detected"],
        "missing_information": res["missing_information"],
    }


@router.get("/{startup_id}", response_model=list[AssumptionOut])
def list_assumptions(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    return (
        db.query(BusinessAssumption)
        .filter(BusinessAssumption.startup_id == startup_id)
        .order_by(BusinessAssumption.id.asc())
        .all()
    )


@router.get("/{startup_id}/risks", response_model=list[RiskOut])
def list_risks(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    return (
        db.query(BusinessRisk)
        .filter(BusinessRisk.startup_id == startup_id)
        .order_by(BusinessRisk.id.asc())
        .all()
    )
