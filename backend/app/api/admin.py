from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.models.user import User

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.post("/approve/{user_id}")
def approve_rescue(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    user.is_approved = True
    db.commit()
    return {"message": "Rescue member approved"}
