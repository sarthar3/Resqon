from pydantic import BaseModel

class IncidentCreate(BaseModel):
    emergency_type: str
    location: str
    severity: str

class IncidentResponse(BaseModel):
    id: int
    emergency_type: str
    location: str
    severity: str
    status: str

    class Config:
        from_attributes = True
