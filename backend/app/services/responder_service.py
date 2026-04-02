from sqlalchemy.orm import Session
from backend.app.models.responder import Responder

def find_best_responder(db: Session, area: str, skill: str):
    return (
        db.query(Responder)
        .filter(
            Responder.area == area,
            Responder.skill == skill,
            Responder.available == True
        )
        .first()
    )
