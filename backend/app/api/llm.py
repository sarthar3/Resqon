from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.incident import Incident
from backend.app.services.llm_service import generate_incident_summary

router = APIRouter(prefix="/llm", tags=["LLM Insights"])

@router.get("/incident/{incident_id}")
def incident_summary(incident_id: int, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    return {
        "summary": generate_incident_summary(incident)
    }
