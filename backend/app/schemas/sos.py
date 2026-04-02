from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.models import Incident
from backend.app.core.database import get_db

router = APIRouter()

@router.post("/sos")
def send_sos(data: dict, db: Session = Depends(get_db)):
    incident = Incident(user_id=data["user_id"])
    db.add(incident)
    db.commit()
    db.refresh(incident)
    return {"message": "SOS received", "id": incident.id}
