from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.adapter import AIRuntimeUnavailableError
from app.ai.orchestrator import CentralOrchestrator
from app.auth import get_current_user
from app.database import get_db
from app.models import BusinessAssumption, Experiment, ExperimentResult, User
from app.routers.startups import get_owned_startup
from app.schemas import (
    ExperimentGenerateRequest,
    ExperimentOut,
    ExperimentResultCreate,
    ExperimentResultOut,
)

router = APIRouter(prefix="/api/experiments", tags=["Experiment Engine"])


@router.post("/{startup_id}/generate", response_model=ExperimentOut)
def generate_experiment(
    startup_id: int,
    payload: ExperimentGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = get_owned_startup(db, startup_id, current_user)
    assumption = None
    if payload.assumption_id is not None:
        assumption = (
            db.query(BusinessAssumption)
            .filter(
                BusinessAssumption.id == payload.assumption_id,
                BusinessAssumption.startup_id == startup.id,
            )
            .first()
        )
        if not assumption:
            raise HTTPException(status_code=404, detail="Assumption not found")
    elif not payload.custom_question:
        raise HTTPException(
            status_code=400, detail="Provide either assumption_id or custom_question"
        )

    orchestrator = CentralOrchestrator(db)
    try:
        return orchestrator.generate_experiment(startup, assumption, payload.custom_question)
    except AIRuntimeUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Experiment generation failed: {exc}")


@router.get("/{startup_id}", response_model=list[ExperimentOut])
def list_experiments(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    return (
        db.query(Experiment)
        .filter(Experiment.startup_id == startup_id)
        .order_by(Experiment.created_at.desc())
        .all()
    )


@router.post("/{startup_id}/{experiment_id}/results", response_model=ExperimentResultOut)
def record_experiment_result(
    startup_id: int,
    experiment_id: int,
    payload: ExperimentResultCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    exp = (
        db.query(Experiment)
        .filter(Experiment.id == experiment_id, Experiment.startup_id == startup_id)
        .first()
    )
    if not exp:
        raise HTTPException(status_code=404, detail="Experiment not found")
    if exp.approval_status != "Approved":
        raise HTTPException(
            status_code=400,
            detail="Human approval gate: Experiment must be Approved by the founder before recording execution results.",
        )

    rate = (
        round((payload.positive_signals / payload.participants_reached) * 100, 1)
        if payload.participants_reached > 0
        else 0.0
    )
    comparison = (
        f"Hypothesis: '{exp.hypothesis}' | Observed: {payload.positive_signals}/{payload.participants_reached} "
        f"({rate}%) positive signals. Outcome marked: {payload.outcome_status}."
    )

    res = ExperimentResult(
        experiment_id=exp.id,
        observed_outcome=payload.observed_outcome,
        participants_reached=payload.participants_reached,
        positive_signals=payload.positive_signals,
        evidence_notes=payload.evidence_notes,
        comparison_summary=comparison,
        outcome_status=payload.outcome_status,
    )
    exp.approval_status = "Completed"
    db.add(res)
    db.commit()
    db.refresh(res)
    return res
