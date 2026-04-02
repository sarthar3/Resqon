from sqlalchemy import Column, Integer, String, Boolean
from ..database import Base

class Team(Base):
    __tablename__ = "teams"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    available = Column(Boolean, default=True)
    current_incident = Column(Integer, nullable=True)
