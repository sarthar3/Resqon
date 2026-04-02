from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from app.database import get_db
from app.models.sos import SOS
from app.websocket_manager import manager

# AI models
from app.ai.risk_model import predict_risk, calculate_priority

router = APIRouter(prefix="/sos", tags=["SOS"])


# ================================
# GET ALL INCIDENTS
# ================================

@router.get("/")
def get_all_sos(db: Session = Depends(get_db)):
    return db.query(SOS).all()


# ================================
# GET MAP LOCATIONS
# ================================

@router.get("/locations")
def get_locations(db: Session = Depends(get_db)):

    sos_list = db.query(SOS).all()

    return [
        {
            "lat": s.lat,
            "lng": s.lng,
            "risk": s.risk,
            "priority": s.priority
        }
        for s in sos_list
    ]


# ================================
# DASHBOARD SUMMARY
# ================================

@router.get("/summary")
def sos_summary(db: Session = Depends(get_db)):

    sos_list = db.query(SOS).all()

    return {
        "total": len(sos_list),
        "pending": len([s for s in sos_list if s.status == "pending"]),
        "active": len([s for s in sos_list if s.status == "in_progress"]),
        "resolved": len([s for s in sos_list if s.status == "resolved"]),
    }


# ================================
# CREATE SOS INCIDENT
# ================================

@router.post("/create")
async def create_sos(payload: dict, db: Session = Depends(get_db)):

    lat = payload.get("lat", 11.01)
    lng = payload.get("lng", 76.95)
    battery = payload.get("battery", 40)

    # -------------------------
    # AI Risk Prediction
    # -------------------------

    risk_score = predict_risk(lat, lng, battery)

    # -------------------------
    # AI Priority Level
    # -------------------------

    priority = calculate_priority(risk_score, battery)

    sos = SOS(
        citizen="demo_user",
        lat=lat,
        lng=lng,
        risk=risk_score,
        priority=priority,
        battery=battery,
        status="pending",
        created_at=datetime.utcnow()
    )

    db.add(sos)
    db.commit()
    db.refresh(sos)

    # -------------------------
    # WebSocket broadcast
    # -------------------------

    await manager.broadcast({
        "type": "NEW_SOS",
        "data": {
            "id": sos.id,
            "lat": sos.lat,
            "lng": sos.lng,
            "risk": sos.risk,
            "priority": sos.priority,
            "status": sos.status
        }
    })

    return sos


# ================================
# UPDATE INCIDENT STATUS
# ================================

@router.put("/{sos_id}/status")
async def update_status(
    sos_id: int,
    status: str,
    db: Session = Depends(get_db)
):

    sos = db.query(SOS).filter(SOS.id == sos_id).first()

    if not sos:
        raise HTTPException(status_code=404, detail="SOS not found")

    sos.status = status
    db.commit()

    await manager.broadcast({
        "type": "STATUS_UPDATE",
        "data": {
            "id": sos.id,
            "status": sos.status
        }
    })

    return {"updated": True}


# ================================
# GET SINGLE INCIDENT
# ================================

@router.get("/{sos_id}")
def get_sos(sos_id: int, db: Session = Depends(get_db)):

    sos = db.query(SOS).filter(SOS.id == sos_id).first()

    if not sos:
        raise HTTPException(status_code=404, detail="SOS not found")

    return sos