from sqlalchemy.orm import Session
from app.models import TimeMeasurement


def record_time_measurement(
    db: Session,
    startup_id: int,
    module_name: str,
    task_name: str,
    manual_time_minutes: float,
    manual_time_source: str,
    ai_processing_minutes: float,
    human_review_minutes: float,
    correction_minutes: float = 0.0,
) -> TimeMeasurement:
    """
    Implements the exact Time-Saved formula:
    Total AI-Assisted Time = AI Processing + Human Review + Correction
    Time Saved = Manual Time - Total AI-Assisted Time
    Time Saved Percentage = (Time Saved / Manual Time) * 100
    """
    total_ai_assisted = round(
        ai_processing_minutes + human_review_minutes + correction_minutes, 2
    )
    time_saved = round(manual_time_minutes - total_ai_assisted, 2)
    pct_reduction = (
        round((time_saved / manual_time_minutes) * 100.0, 2)
        if manual_time_minutes > 0
        else 0.0
    )

    tm = TimeMeasurement(
        startup_id=startup_id,
        module_name=module_name,
        task_name=task_name,
        manual_time_minutes=round(manual_time_minutes, 2),
        manual_time_source=manual_time_source,
        ai_processing_minutes=round(ai_processing_minutes, 2),
        human_review_minutes=round(human_review_minutes, 2),
        correction_minutes=round(correction_minutes, 2),
        total_ai_assisted_minutes=total_ai_assisted,
        time_saved_minutes=time_saved,
        percentage_reduction=pct_reduction,
    )
    db.add(tm)
    db.commit()
    db.refresh(tm)
    return tm
