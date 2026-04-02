from datetime import datetime

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from .core.database import Base



# ---------------- USER MODEL ----------------
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)
    role = Column(String, default="CITIZEN")
    created_at = Column(DateTime, default=datetime.utcnow)

    incidents = relationship(
        "Incident",
        back_populates="user",
        cascade="all, delete-orphan"
    )


# ---------------- INCIDENT / SOS MODEL ----------------
class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    emergency_type = Column(String, nullable=False)
    status = Column(String, default="OPEN")   # OPEN → ASSIGNED → RESOLVED
    assigned_to = Column(String, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="incidents")
