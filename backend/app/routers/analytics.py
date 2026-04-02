from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.sos import SOS
from app.ml.risk_model import predict_risk_zones

router = APIRouter()


@router.get("/analytics/risk-zones")
def risk_zones(db: Session = Depends(get_db)):

    incidents = db.query(SOS).all()

    zones = predict_risk_zones(incidents)

    return {"zones": zones}