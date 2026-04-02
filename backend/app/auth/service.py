from sqlalchemy.orm import Session
from fastapi import HTTPException

from ..core.database import SessionLocal
from ..models.user import User
from .schemas import RegisterRequest, LoginRequest
from .jwt_utils import create_access_token


# =============================
# REGISTER (Citizen only)
# =============================
def register_user(data: RegisterRequest):
    db: Session = SessionLocal()

    # Check if mobile already exists
    existing = db.query(User).filter(User.mobile == data.mobile).first()
    if existing:
        raise HTTPException(status_code=400, detail="User already registered")

    user = User(
        name=data.name,
        area=data.area,
        mobile=data.mobile,
        role="citizen"
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token({
        "user_id": user.id,
        "role": user.role
    })

    return {
        "message": "Registration successful",
        "access_token": token,
        "token_type": "bearer"
    }


# =============================
# LOGIN (Citizen / Rescue)
# =============================
def login_user(data: LoginRequest):
    db: Session = SessionLocal()

    user = db.query(User).filter(User.mobile == data.mobile).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({
        "user_id": user.id,
        "role": user.role
    })

    return {
        "message": "Login successful",
        "access_token": token,
        "token_type": "bearer",
        "role": user.role
    }
