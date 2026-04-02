from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models.sos import SOS

router = APIRouter()


@router.post("/copilot")
def ai_copilot(db: Session = Depends(get_db)):
    sos_list = db.query(SOS).all()

    if not sos_list:
        return {"response": "No active incidents in the system."}

    high_risk = [s for s in sos_list if s.risk > 0.7]
    low_battery = [s for s in sos_list if s.battery < 20]
    active = [s for s in sos_list if s.status != "resolved"]

    summary = (
        f"Active incidents: {len(active)} | "
        f"High-risk incidents: {len(high_risk)} | "
        f"Low-battery incidents: {len(low_battery)}. "
        f"Recommended action: Dispatch responders to high-risk SOS first."
    )

    return {"response": summary}
