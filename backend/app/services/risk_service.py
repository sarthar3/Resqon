from sqlalchemy.orm import Session
from backend.app.models.incident import Incident
from collections import Counter


def predict_high_risk_zone(db: Session):
    locations = [i.location for i in db.query(Incident).all()]
    if not locations:
        return {"risk_zone": "No data"}

    most_common = Counter(locations).most_common(1)[0][0]

    return {
        "risk_zone": most_common,
        "risk_level": "HIGH"
    }
