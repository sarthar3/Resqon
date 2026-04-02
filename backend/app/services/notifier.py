from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.auth.jwt_utils import verify_access_token

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

class Notifier:
    def __init__(self, db: Session = Depends(get_db)):
        self.db = db

    def authenticate_user(self, credentials: dict):
        user = self.db.query(User).filter(User.phone == credentials.get('phone')).first()
        if not user or not verify_access_token(credentials.get('token')):
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
        return user

    def notify_user(self, user_id: int, message: str):
        # Implementation of notification logic
        pass