from sqlalchemy import Column, Integer, String, DateTime
from datetime import datetime

from ..database import Base


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    status = Column(String, default="pending")
    priority_score = Column(Integer, default=20)
    created_at = Column(DateTime, default=datetime.utcnow)
