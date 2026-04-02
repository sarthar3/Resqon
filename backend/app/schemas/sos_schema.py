from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class DeviceInfoSchema(BaseModel):
    """Device information for fingerprinting"""
    device_id: str
    os: str
    browser: str
    model: Optional[str] = None
    ip_address: Optional[str] = None
    user_agent: Optional[str] = None


class LocationSchema(BaseModel):
    """Location data"""
    lat: float = Field(..., ge=-90, le=90)
    lon: float = Field(..., ge=-180, le=180)


class SosReportRequest(BaseModel):
    """SOS report submission request"""
    incident_type: str  # Fire, Accident, Flood, Medical, Crime
    description: str = Field(..., min_length=10, max_length=1000)
    photo_url: Optional[str] = None
    location_lat: float = Field(..., ge=-90, le=90)
    location_lon: float = Field(..., ge=-180, le=180)
    device_id: str
    device_info: DeviceInfoSchema


class SosReportResponse(BaseModel):
    """SOS report submission response"""
    sos_id: int
    status: str
    fraud_score: float
    message: str


class SosDetailResponse(BaseModel):
    """Detailed SOS information"""
    id: int
    citizen_id: int
    incident_type: str
    description: str
    photo_url: Optional[str]
    location_lat: float
    location_lon: float
    fraud_score: float
    is_verified: bool
    status: str
    timestamp: datetime
    admin_notes: Optional[str]
    
    class Config:
        from_attributes = True


class AdminSosReviewRequest(BaseModel):
    """Admin review of SOS request"""
    is_valid: bool
    notes: str = Field(..., min_length=5, max_length=500)


class AdminSosReviewResponse(BaseModel):
    """Admin review response"""
    sos_id: int
    status: str
    message: str
    reviewed_at: datetime


class FraudLogResponse(BaseModel):
    """Fraud log entry"""
    id: int
    citizen_id: int
    violation_type: str
    reason: str
    fraud_score: float
    action_taken: str
    timestamp: datetime
    
    class Config:
        from_attributes = True


# Legacy schema (keeping for compatibility)
class SOSRequest(BaseModel):
    emergency_type: str
    message: str
    latitude: float
    longitude: float
    priority: int
