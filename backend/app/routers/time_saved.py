from collections import defaultdict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import TimeMeasurement, User
from app.routers.startups import get_owned_startup
from app.schemas import TimeMeasurementCreate, TimeMeasurementOut, TimeSummaryOut
from app.services.time_tracker import record_time_measurement

router = APIRouter(prefix="/api/time-saved", tags=["Time Saved Analytics"])


@router.post("/{startup_id}", response_model=TimeMeasurementOut)
def log_time_measurement(
    startup_id: int,
    payload: TimeMeasurementCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    startup = get_owned_startup(db, startup_id, current_user)
    return record_time_measurement(
        db=db,
        startup_id=startup.id,
        module_name=payload.module_name,
        task_name=payload.task_name,
        manual_time_minutes=payload.manual_time_minutes,
        manual_time_source=payload.manual_time_source,
        ai_processing_minutes=payload.ai_processing_minutes,
        human_review_minutes=payload.human_review_minutes,
        correction_minutes=payload.correction_minutes,
    )


@router.get("/{startup_id}", response_model=TimeSummaryOut)
def get_time_summary(
    startup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_startup(db, startup_id, current_user)
    rows = (
        db.query(TimeMeasurement)
        .filter(TimeMeasurement.startup_id == startup_id)
        .order_by(TimeMeasurement.created_at.desc())
        .all()
    )

    total_manual = round(sum(r.manual_time_minutes for r in rows), 2)
    total_ai = round(sum(r.total_ai_assisted_minutes for r in rows), 2)
    total_saved = round(sum(r.time_saved_minutes for r in rows), 2)
    avg_pct = round((total_saved / total_manual) * 100, 1) if total_manual > 0 else 0.0

    grouped = defaultdict(lambda: {"manual": 0.0, "ai_assisted": 0.0, "saved": 0.0, "tasks": 0})
    for r in rows:
        g = grouped[r.module_name]
        g["manual"] += r.manual_time_minutes
        g["ai_assisted"] += r.total_ai_assisted_minutes
        g["saved"] += r.time_saved_minutes
        g["tasks"] += 1

    by_module = [
        {
            "module": mod,
            "tasks": vals["tasks"],
            "manual_minutes": round(vals["manual"], 1),
            "ai_assisted_minutes": round(vals["ai_assisted"], 1),
            "time_saved_minutes": round(vals["saved"], 1),
        }
        for mod, vals in grouped.items()
    ]

    return TimeSummaryOut(
        total_tasks=len(rows),
        total_manual_minutes=total_manual,
        total_ai_assisted_minutes=total_ai,
        total_time_saved_minutes=total_saved,
        average_percentage_reduction=avg_pct,
        by_module=by_module,
        measurements=[TimeMeasurementOut.model_validate(r) for r in rows],
    )
