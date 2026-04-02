from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
import random

from app.database import get_db
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["Auth"])


# =========================
# Request Schemas
# =========================

class RegisterRequest(BaseModel):
    name: str
    phone: str
    password: str
    role: str
    department: str | None = None


class OTPVerifyRequest(BaseModel):
    phone: str
    otp: str


class LoginRequest(BaseModel):
    phone: str
    password: str


# =========================
# OTP Generator
# =========================

def generate_otp():
    return str(random.randint(100000, 999999))


@router.post("/register")
def register(user: RegisterRequest, db: Session = Depends(get_db)):

    existing = db.query(User).filter(User.phone == user.phone).first()

    if existing:
        raise HTTPException(status_code=400, detail="User already exists")

    otp = generate_otp()

    new_user = User(
        name=user.name,
        phone=user.phone,
        password=user.password,
        role=user.role,
        department=user.department,
        otp_code=otp,
        is_verified=False,
        is_approved=True if user.role == "citizen" else False,
    )

    db.add(new_user)
    db.commit()

    print("OTP:", otp)   # console OTP simulation

    return {
        "message": "OTP sent (console simulation)",
        "phone": user.phone
    }


# =========================
# Verify OTP
# =========================

@router.post("/verify-otp")
def verify_otp(data: OTPVerifyRequest, db: Session = Depends(get_db)):

    user = db.query(User).filter(User.phone == data.phone).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.otp_code != data.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")

    user.is_verified = True
    user.otp_code = None

    db.commit()

    return {
        "message": "OTP verification successful"
    }


# =========================
# Login
# =========================

@router.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):

    user = db.query(User).filter(User.phone == data.phone).first()

    if not user or user.password != data.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    if not user.is_verified:
        raise HTTPException(status_code=403, detail="OTP not verified")

    if user.role == "rescue" and not user.is_approved:
        raise HTTPException(status_code=403, detail="Waiting admin approval")

    return {
        "message": "Login successful",
        "user": {
            "name": user.name,
            "phone": user.phone,
            "role": user.role
        }
    }