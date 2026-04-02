from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text
from datetime import datetime
from ..database import Base


class SosRequest(Base):
    """SOS emergency request with fraud scoring"""
    __tablename__ = "sos_requests"

    id = Column(Integer, primary_key=True, index=True)
    citizen_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Incident details
    incident_type = Column(String, nullable=False)  # Fire, Accident, Flood, Medical, Crime
    description = Column(Text, nullable=False)
    photo_url = Column(String, nullable=True)
    
    # Location data
    location_lat = Column(Float, nullable=False)
    location_lon = Column(Float, nullable=False)
    
    # Device fingerprint
    device_id = Column(String, nullable=False, index=True)
    ip_address = Column(String, nullable=True)
    user_agent = Column(String, nullable=True)
    
    # Fraud validation
    fraud_score = Column(Float, default=0.0)  # 0-100
    is_verified = Column(Boolean, default=False)
    status = Column(String, default="REPORTED")  # REPORTED, VERIFIED, FAKE, RESOLVED, CLOSED
    
    # Admin review
    admin_approved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    admin_notes = Column(Text, nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    
    # Timestamps
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class SosFraudLog(Base):
    """Logs of fraud violations and detections"""
    __tablename__ = "sos_fraud_logs"

    id = Column(Integer, primary_key=True, index=True)
    citizen_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    sos_request_id = Column(Integer, ForeignKey("sos_requests.id"), nullable=True)
    
    # Violation details
    violation_type = Column(String, nullable=False)  # INVALID_LOCATION, RATE_LIMIT_EXCEEDED, FRAUD_SCORE_ANALYSIS, etc.
    reason = Column(Text, nullable=False)
    fraud_score = Column(Float, default=0.0)
    
    # Action taken
    action_taken = Column(String)  # REJECTED, ADMIN_REVIEW, INSTANT_ALERT
    
    # Timestamp
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)


class DeviceFingerprint(Base):
    """Device fingerprint tracking"""
    __tablename__ = "device_fingerprints"

    id = Column(Integer, primary_key=True, index=True)
    citizen_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    
    # Device info
    device_id = Column(String, nullable=False, unique=True, index=True)
    device_name = Column(String, nullable=True)
    os = Column(String, nullable=True)
    browser = Column(String, nullable=True)
    
    # Trust metrics
    trust_score = Column(Float, default=0.0)  # 0-100
    first_seen = Column(DateTime, default=datetime.utcnow)
    last_seen = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    request_count = Column(Integer, default=0)
