from sqlalchemy import Column, Integer, String, Boolean
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String, nullable=False)

    phone = Column(String, unique=True, index=True)

    password = Column(String)

    role = Column(String)

    department = Column(String, nullable=True)

    otp_code = Column(String, nullable=True)

    is_verified = Column(Boolean, default=False)

    # ADD THIS LINE
    is_approved = Column(Boolean, default=False)