from sqlalchemy.orm import Session
from backend.app.models.user import User

def register_user(db: Session, data):
    existing = db.query(User).filter(User.mobile == data.mobile).first()
    if existing:
        return None

    user = User(
        full_name=data.full_name,
        mobile=data.mobile,
        area=data.area,
        password=data.password   # (hash later)
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user
