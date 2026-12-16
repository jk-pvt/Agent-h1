from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Scenario, User
from app.routers.startups import get_owned_startup
from app.schemas import ScenarioCreateRequest, ScenarioOut
from app.services.decision_math import simulate_pricing_and_unit_economics
from app.services.time_tracker import record_time_measurement

router = APIRouter(prefix="/api/scenarios", tags=["Decision Simulator"])


@router.post("/{startup_id}/simulate", response_model=ScenarioOut)
def run_simulation(
    startup_id: int,
    payload: ScenarioCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = get_owned_startup(db, startup_id, current_user)

    calc = simulate_pricing_and_unit_economics(
        scenario_type=payload.scenario_type,
        current_price=payload.current_price,
        proposed_price=payload.proposed_price,
        monthly_customers=payload.monthly_customers,
        conversion_change_pct=payload.conversion_change_pct,
        variable_cost_per_unit=payload.variable_cost_per_unit,
        fixed_monthly_cost=payload.fixed_monthly_cost,
    )

    scenario = Scenario(
        startup_id=startup.id,
        title=payload.title,
        scenario_type=payload.scenario_type,
        current_assumption=f"Price {payload.current_price}/mo at {payload.monthly_customers} customers",
        proposed_change=f"Price {payload.proposed_price}/mo with {payload.conversion_change_pct}% volume change",
        inputs_used=calc["inputs_used"],
        calculation_methodology=calc["calculation_methodology"],
        estimated_outcome=calc["estimated_outcome"],
        risks=calc["risks"],
        missing_information=calc["missing_information"],
        limitations=calc["limitations"],
        founder_decision="Pending",
    )
    db.add(scenario)
    db.commit()
    db.refresh(scenario)

    record_time_measurement(
        db=db,
        startup_id=startup.id,
        module_name="Decision Simulator",
        task_name=f"Run deterministic financial scenario: {payload.title}",
        manual_time_minutes=45.0,
        manual_time_source="Estimated",
        ai_processing_minutes=0.05,
        human_review_minutes=3.0,
        correction_minutes=0.5,
    )
    return scenario


@router.get("/{startup_id}", response_model=list[ScenarioOut])
def list_scenarios(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    return (
        db.query(Scenario)
        .filter(Scenario.startup_id == startup_id)
        .order_by(Scenario.created_at.desc())
        .all()
    )
