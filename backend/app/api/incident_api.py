from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.services.incident_service import update_incident_status
from backend.app.models import Incident

router = APIRouter(prefix="/incidents", tags=["Incidents"])


@router.get("/")
def list_incidents(db: Session = Depends(get_db)):
    return db.query(Incident).order_by(Incident.created_at.desc()).all()


@router.patch("/{incident_id}/status")
def change_status(
    incident_id: int,
    status: str,
    db: Session = Depends(get_db)
):
    incident = update_incident_status(db, incident_id, status)

    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    return {
        "message": "Status updated",
        "incident_id": incident.id,
        "new_status": incident.status
    }
