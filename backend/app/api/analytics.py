from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from collections import defaultdict

from backend.app.core.database import get_db
from backend.app.models import Incident

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/kpis")
def dashboard_kpis(db: Session = Depends(get_db)):
    total = db.query(func.count(Incident.id)).scalar()

    active = (
        db.query(func.count(Incident.id))
        .filter(Incident.status != "resolved")
        .scalar()
    )

    resolved = (
        db.query(func.count(Incident.id))
        .filter(Incident.status == "resolved")
        .scalar()
    )

    return {
        "total": total,
        "active": active,
        "resolved": resolved
    }


# DAILY INCIDENT ANALYTICS (for chart)
@router.get("/daily-incidents")
def daily_incidents(db: Session = Depends(get_db)):
    incidents = db.query(Incident).all()

    counts = defaultdict(int)

    for i in incidents:
        if i.created_at:
            day = str(i.created_at.date())
            counts[day] += 1

    return [{"date": k, "count": v} for k, v in counts.items()]
