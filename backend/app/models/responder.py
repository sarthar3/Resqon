from sqlalchemy import Column, Integer, Float, String
from app.database import Base


class Responder(Base):

    __tablename__ = "responders"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String)

    latitude = Column(Float)

    longitude = Column(Float)

    status = Column(String, default="available")