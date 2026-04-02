from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime

from app.database import Base


class SOS(Base):

    __tablename__ = "sos"

    id = Column(Integer, primary_key=True, index=True)

    citizen = Column(String)

    lat = Column(Float)

    lng = Column(Float)

    priority = Column(Integer)

    risk = Column(Float)

    battery = Column(Integer)

    status = Column(String, default="pending")

    created_at = Column(DateTime, default=datetime.utcnow)