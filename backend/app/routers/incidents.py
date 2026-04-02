from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional

from app.database import get_db
from app.models.sos import SOS
from app.models.user import User
from app.auth.jwt_utils import create_access_token
from app.ai.risk_model import predict_risk, calculate_priority

router = APIRouter(prefix="/incidents", tags=["Incidents"])


# ========================
# Helper Functions
# ========================

def get_current_user(authorization: str = None, db: Session = None) -> User:
    # Simplified: in production, verify JWT token properly
    # For now, we'll just check if user exists
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return None


def incident_to_dict(sos: SOS) -> dict:
    """Convert SOS model to incident response dict"""
    return {
        "id": str(sos.id),
        "type": sos.type or "unknown",
        "description": sos.description or "",
        "status": sos.status or "pending",
        "latitude": sos.lat,
        "longitude": sos.lng,
        "severity": sos.priority or 5,
        "location": {
            "latitude": sos.lat,
            "longitude": sos.lng,
        },
        "createdAt": sos.created_at.isoformat() if hasattr(sos, 'created_at') else datetime.now().isoformat(),
        "updatedAt": datetime.now().isoformat(),
        "risk": sos.risk or 0,
        "priority": sos.priority or 5,
    }


# ========================
# GET ALL INCIDENTS
# ========================

@router.get("/")
def get_incidents(db: Session = Depends(get_db)):
    """Get all incidents"""
    incidents = db.query(SOS).all()
    return [incident_to_dict(i) for i in incidents]


# ========================
# GET USER'S INCIDENTS
# ========================

@router.get("/my")
def get_my_incidents(db: Session = Depends(get_db)):
    """Get incidents reported by current user"""
    # For now, return all incidents (in production, filter by user_id)
    incidents = db.query(SOS).all()
    return [incident_to_dict(i) for i in incidents]


# ========================
# GET INCIDENT BY ID
# ========================

@router.get("/{incident_id}")
def get_incident(incident_id: int, db: Session = Depends(get_db)):
    """Get specific incident"""
    incident = db.query(SOS).filter(SOS.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    return incident_to_dict(incident)


# ========================
# REPORT EMERGENCY (SOS)
# ========================

@router.post("/report-emergency")
async def report_emergency(
    emergencyType: str = Form(...),
    description: str = Form(default=""),
    location: str = Form(...),
    severity: int = Form(default=5),
    batteryLevel: Optional[float] = Form(None),
    networkStatus: Optional[str] = Form(None),
    photo: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
):
    """Report an emergency incident"""
    import json
    
    try:
        loc = json.loads(location)
        latitude = loc.get("latitude", 0)
        longitude = loc.get("longitude", 0)
    except:
        latitude = 0
        longitude = 0

    # Calculate risk and priority using AI
    risk_score = predict_risk(emergencyType, description, severity)
    priority = calculate_priority(risk_score, severity)

    # Create new SOS incident
    new_sos = SOS(
        type=emergencyType,
        description=description,
        lat=latitude,
        lng=longitude,
        status="pending",
        risk=risk_score,
        priority=priority,
    )

    db.add(new_sos)
    db.commit()
    db.refresh(new_sos)

    return incident_to_dict(new_sos)


# ========================
# UPDATE INCIDENT STATUS
# ========================

@router.patch("/{incident_id}")
def update_incident_status(
    incident_id: int,
    status: str = Form(...),
    db: Session = Depends(get_db),
):
    """Update incident status"""
    incident = db.query(SOS).filter(SOS.id == incident_id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    incident.status = status
    db.commit()
    db.refresh(incident)
    
    return incident_to_dict(incident)


# ========================
# GET NEARBY INCIDENTS
# ========================

@router.get("/nearby")
def get_nearby_incidents(
    latitude: float,
    longitude: float,
    radius: float = 5,
    db: Session = Depends(get_db),
):
    """Get incidents nearby (within radius km)"""
    # Simplified distance calculation
    # In production, use proper geospatial queries
    incidents = db.query(SOS).all()
    
    nearby = []
    for incident in incidents:
        # Simple distance calculation
        import math
        lat_diff = abs(incident.lat - latitude)
        lng_diff = abs(incident.lng - longitude)
        distance = math.sqrt(lat_diff**2 + lng_diff**2)
        
        if distance <= radius:
            nearby.append(incident_to_dict(incident))
    
    return nearby
