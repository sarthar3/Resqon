from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime

from backend.app.core.database import get_db
from backend.app.models import Incident

router = APIRouter(prefix="/sos", tags=["SOS"])


# CREATE SOS INCIDENT
@router.post("/")
def create_sos(payload: dict, db: Session = Depends(get_db)):
    incident = Incident(
        latitude=payload.get("latitude"),
        longitude=payload.get("longitude"),
        emergency_type=payload.get("emergency_type", "general"),
        battery_level=payload.get("battery_level", 100),
        status="reported",
        priority_score=50,
        created_at=datetime.utcnow(),
    )

    db.add(incident)
    db.commit()
    db.refresh(incident)

    return {"message": "SOS created", "incident_id": incident.id}


# SOS HISTORY
@router.get("/history")
def get_sos_history(db: Session = Depends(get_db)):
    incidents = (
        db.query(Incident)
        .order_by(Incident.id.desc())
        .limit(10)
        .all()
    )

    return [
        {
            "id": i.id,
            "status": i.status,
            "priority": i.priority_score,
            "created_at": i.created_at,
            "latitude": i.latitude,
            "longitude": i.longitude,
        }
        for i in incidents
    ]


# UPDATE INCIDENT STATUS
@router.patch("/{incident_id}/status")
def update_status(incident_id: int, status: str, db: Session = Depends(get_db)):
    incident = db.query(Incident).filter(Incident.id == incident_id).first()

    if not incident:
        return {"error": "Incident not found"}

    incident.status = status
    db.commit()

    return {"message": "Status updated"}
