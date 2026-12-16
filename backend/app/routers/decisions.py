from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import (
    BusinessAssumption,
    BusinessRisk,
    Commitment,
    Experiment,
    HumanDecision,
    InvestorFeedback,
    MarketFinding,
    Scenario,
    User,
)
from app.routers.startups import get_owned_startup
from app.schemas import DecisionCreate, DecisionOut

router = APIRouter(prefix="/api/decisions", tags=["Human Judgment"])


DECISION_STATUS_MAP = {
    "Approve": "Approved",
    "Reject": "Rejected",
    "Challenge": "Challenged",
    "Edit": "Edited",
    "Request Additional Evidence": "Needs Evidence",
}


@router.post("/{startup_id}", response_model=DecisionOut)
def record_human_decision(
    startup_id: int,
    payload: DecisionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = get_owned_startup(db, startup_id, current_user)
    mapped_status = DECISION_STATUS_MAP[payload.founder_decision]
    now_iso = datetime.now(timezone.utc).isoformat()

    original_snapshot: dict = {}
    relevant_evidence = ""
    previous_history: list = []

    if payload.entity_type == "assumption":
        entity = (
            db.query(BusinessAssumption)
            .filter(
                BusinessAssumption.id == payload.entity_id,
                BusinessAssumption.startup_id == startup.id,
            )
            .first()
        )
        if not entity:
            raise HTTPException(status_code=404, detail="Assumption not found")
        original_snapshot = {
            "assumption_code": entity.assumption_code,
            "description": entity.description,
            "evidence_status": entity.evidence_status,
            "founder_decision": entity.founder_decision,
        }
        relevant_evidence = entity.supporting_evidence or entity.source_document
        previous_history = list(entity.decision_history or [])

        entity.founder_decision = mapped_status
        entity.founder_comments = payload.founder_comments
        if payload.modified_description:
            entity.description = payload.modified_description
        if payload.founder_decision == "Approve" and entity.evidence_status == "Unverified":
            entity.evidence_status = "Partially supported"

        history_entry = {
            "decision": payload.founder_decision,
            "comments": payload.founder_comments,
            "modified_description": payload.modified_description,
            "timestamp": now_iso,
        }
        entity.decision_history = previous_history + [history_entry]

    elif payload.entity_type == "risk":
        entity = (
            db.query(BusinessRisk)
            .filter(BusinessRisk.id == payload.entity_id, BusinessRisk.startup_id == startup.id)
            .first()
        )
        if not entity:
            raise HTTPException(status_code=404, detail="Risk not found")
        original_snapshot = {"title": entity.title, "description": entity.description}
        entity.founder_decision = mapped_status
        entity.founder_comments = payload.founder_comments
        if payload.modified_description:
            entity.description = payload.modified_description

    elif payload.entity_type == "experiment":
        entity = (
            db.query(Experiment)
            .filter(Experiment.id == payload.entity_id, Experiment.startup_id == startup.id)
            .first()
        )
        if not entity:
            raise HTTPException(status_code=404, detail="Experiment not found")
        original_snapshot = {
            "title": entity.title,
            "hypothesis": entity.hypothesis,
            "success_criteria": entity.success_criteria,
            "approval_status": entity.approval_status,
        }
        entity.approval_status = mapped_status if mapped_status in ("Approved", "Rejected") else "Pending Approval"
        entity.founder_comments = payload.founder_comments
        if payload.modified_success_criteria:
            entity.success_criteria = payload.modified_success_criteria
        if payload.modified_description:
            entity.hypothesis = payload.modified_description

    elif payload.entity_type == "scenario":
        entity = (
            db.query(Scenario)
            .filter(Scenario.id == payload.entity_id, Scenario.startup_id == startup.id)
            .first()
        )
        if not entity:
            raise HTTPException(status_code=404, detail="Scenario not found")
        original_snapshot = {"title": entity.title, "proposed_change": entity.proposed_change}
        entity.founder_decision = mapped_status

    elif payload.entity_type == "market_finding":
        entity = (
            db.query(MarketFinding)
            .filter(MarketFinding.id == payload.entity_id, MarketFinding.startup_id == startup.id)
            .first()
        )
        if not entity:
            raise HTTPException(status_code=404, detail="Market finding not found")
        original_snapshot = {"finding": entity.finding, "source_name": entity.source_name}
        relevant_evidence = entity.supporting_excerpt
        entity.founder_decision = mapped_status
        if payload.modified_description:
            entity.finding = payload.modified_description

    elif payload.entity_type == "investor_feedback":
        entity = (
            db.query(InvestorFeedback)
            .filter(InvestorFeedback.id == payload.entity_id, InvestorFeedback.startup_id == startup.id)
            .first()
        )
        if not entity:
            raise HTTPException(status_code=404, detail="Investor feedback not found")
        original_snapshot = {"investor_name": entity.investor_name}
        entity.founder_decision = mapped_status

    elif payload.entity_type == "commitment":
        entity = (
            db.query(Commitment)
            .filter(Commitment.id == payload.entity_id, Commitment.startup_id == startup.id)
            .first()
        )
        if not entity:
            raise HTTPException(status_code=404, detail="Commitment not found")
        original_snapshot = {"description": entity.description}
        entity.founder_decision = mapped_status
        if payload.modified_description:
            entity.description = payload.modified_description

    modified_info = None
    if payload.modified_description or payload.modified_success_criteria:
        modified_info = {
            "modified_description": payload.modified_description,
            "modified_success_criteria": payload.modified_success_criteria,
        }

    decision = HumanDecision(
        startup_id=startup.id,
        entity_type=payload.entity_type,
        entity_id=payload.entity_id,
        original_ai_output=original_snapshot,
        founder_decision=payload.founder_decision,
        founder_comments=payload.founder_comments,
        modified_information=modified_info,
        relevant_evidence=relevant_evidence,
        previous_history=previous_history,
    )
    db.add(decision)
    db.commit()
    db.refresh(decision)
    return decision


@router.get("/{startup_id}", response_model=list[DecisionOut])
def list_decisions(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    return (
        db.query(HumanDecision)
        .filter(HumanDecision.startup_id == startup_id)
        .order_by(HumanDecision.decided_at.desc())
        .all()
    )
