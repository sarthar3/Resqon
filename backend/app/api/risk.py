from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.services.risk_service import predict_high_risk_zone

router = APIRouter(prefix="/risk", tags=["Risk Prediction"])

@router.get("/zone")
def risk_zone(db: Session = Depends(get_db)):
    return predict_high_risk_zone(db)
