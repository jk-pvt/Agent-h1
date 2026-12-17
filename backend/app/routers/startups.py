from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import (
    BusinessAssumption,
    BusinessRisk,
    EvidenceSource,
    Experiment,
    HumanDecision,
    MarketFinding,
    Scenario,
    Startup,
    StartupDocument,
    User,
    WorkflowRun,
)
from app.schemas import StartupCreate, StartupOut

router = APIRouter(prefix="/api/startups", tags=["Startups"])


def get_owned_startup(db: Session, startup_id: int, user: User) -> Startup:
    startup = (
        db.query(Startup)
        .filter(Startup.id == startup_id, Startup.user_id == user.id)
        .first()
    )
    if not startup:
        raise HTTPException(status_code=404, detail="Startup not found")
    return startup


@router.post("", response_model=StartupOut, status_code=status.HTTP_201_CREATED)
def create_startup(
    payload: StartupCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = Startup(
        user_id=current_user.id,
        name=payload.name,
        description=payload.description,
        stage=payload.stage,
        target_customers=payload.target_customers,
        location=payload.location,
        competitors_summary=payload.competitors_summary,
        pricing_revenue_model=payload.pricing_revenue_model,
    )
    db.add(startup)
    db.commit()
    db.refresh(startup)

    # Record initial founder input as an EvidenceSource for traceability
    ev = EvidenceSource(
        startup_id=startup.id,
        title="Founder Onboarding Profile",
        source_type="founder_input",
        excerpt=payload.description[:500],
        evidence_strength="Limited evidence",
    )
    db.add(ev)
    db.commit()
    return startup


@router.get("", response_model=list[StartupOut])
def list_startups(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Startup)
        .filter(Startup.user_id == current_user.id)
        .order_by(Startup.created_at.desc())
        .all()
    )


@router.get("/{startup_id}", response_model=StartupOut)
def get_startup(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_owned_startup(db, startup_id, current_user)


@router.get("/{startup_id}/summary")
def get_startup_dashboard_summary(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = get_owned_startup(db, startup_id, current_user)
    assumptions = db.query(BusinessAssumption).filter(BusinessAssumption.startup_id == startup.id).all()
    risks = db.query(BusinessRisk).filter(BusinessRisk.startup_id == startup.id).all()
    findings = db.query(MarketFinding).filter(MarketFinding.startup_id == startup.id).all()
    experiments = db.query(Experiment).filter(Experiment.startup_id == startup.id).all()
    decisions = db.query(HumanDecision).filter(HumanDecision.startup_id == startup.id).all()
    docs_count = db.query(StartupDocument).filter(StartupDocument.startup_id == startup.id).count()
    scenarios_count = db.query(Scenario).filter(Scenario.startup_id == startup.id).count()

    unverified_assumptions = sum(1 for a in assumptions if a.evidence_status in ("Unverified", "Insufficient information"))
    pending_approvals = (
        sum(1 for a in assumptions if a.founder_decision == "Pending")
        + sum(1 for r in risks if r.founder_decision == "Pending")
        + sum(1 for e in experiments if e.approval_status == "Pending Approval")
    )

    return {
        "startup": StartupOut.model_validate(startup),
        "counts": {
            "assumptions_total": len(assumptions),
            "unverified_assumptions": unverified_assumptions,
            "critical_risks": sum(1 for r in risks if r.severity in ("Critical", "High")),
            "market_findings": len(findings),
            "experiments_total": len(experiments),
            "approved_experiments": sum(1 for e in experiments if e.approval_status == "Approved"),
            "pending_approvals": pending_approvals,
            "human_decisions_recorded": len(decisions),
            "documents_count": docs_count,
            "scenarios_count": scenarios_count,
        },
    }


@router.get("/{startup_id}/workflows")
def list_workflow_runs(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    runs = (
        db.query(WorkflowRun)
        .filter(WorkflowRun.startup_id == startup_id)
        .order_by(WorkflowRun.created_at.desc())
        .all()
    )
    return [
        {
            "id": w.id,
            "workflow_uid": w.workflow_uid,
            "selected_modules": w.selected_modules,
            "input_documents": w.input_documents,
            "ai_model_used": w.ai_model_used,
            "processing_status": w.processing_status,
            "generated_findings": w.generated_findings,
            "evidence_references": w.evidence_references,
            "errors": w.errors,
            "duration_seconds": w.duration_seconds,
            "created_at": w.created_at,
            "completed_at": w.completed_at,
        }
        for w in runs
    ]
