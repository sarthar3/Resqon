from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models import Incident

router = APIRouter(prefix="/insights", tags=["Insights"])


@router.get("/")
def generate_insight(db: Session = Depends(get_db)):
    incidents = db.query(Incident).all()

    if not incidents:
        return {"insight": "No incidents recorded today."}

    high_priority = len([i for i in incidents if i.priority_score > 70])

    return {
        "insight": f"{high_priority} high-priority incidents detected. Monitor response times."
    }
