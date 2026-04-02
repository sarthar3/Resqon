from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime

from backend.app.core.database import get_db
from backend.app.services.incident_service import (
    get_all_incidents,
    update_incident_status
)
from backend.app.core.ws_manager import broadcast_message
from backend.app.models.sos_fraud import SosRequest, SosFraudLog, DeviceFingerprint
from backend.app.models.user import User
from backend.app.schemas.sos_schema import (
    SosReportRequest,
    SosReportResponse,
    SosDetailResponse,
    AdminSosReviewRequest,
    AdminSosReviewResponse,
    FraudLogResponse
)
from backend.app.services.fraud_detection_service import (
    RateLimitService,
    FraudDetectionEngine,
    DeviceFingerprintService,
    LocationValidatorService
)
from backend.app.auth.dependencies import get_current_user

router = APIRouter(prefix="/incidents", tags=["Incidents"])


@router.get("/")
def list_incidents(db: Session = Depends(get_db)):
    return get_all_incidents(db)


@router.patch("/{incident_id}/status")
async def change_status(
    incident_id: int,
    status: str,
    db: Session = Depends(get_db)
):
    incident = update_incident_status(db, incident_id, status)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    # WebSocket broadcast on status change
    await broadcast_message({
        "type": "STATUS_UPDATE",
        "incident_id": incident.id,
        "new_status": incident.status
    })

    return {
        "incident_id": incident.id,
        "status": incident.status
    }


# ==================== ANTI-FAKE SOS ENDPOINTS ====================


@router.post("/report_sos", response_model=SosReportResponse)
async def report_sos(
    sos_request: SosReportRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Submit SOS emergency report with anti-fraud validation
    
    Returns:
    - sos_id: Unique SOS identifier
    - status: REPORTED or FAKE
    - fraud_score: 0-100 fraud risk score
    - message: Result message
    """
    
    citizen_id = current_user.id
    
    # Layer 2: Check rate limits
    allowed, rate_msg = await RateLimitService.check_rate_limit(citizen_id)
    if not allowed:
        db.add(SosFraudLog(
            citizen_id=citizen_id,
            violation_type="RATE_LIMIT_EXCEEDED",
            reason=rate_msg,
            fraud_score=50.0,
            action_taken="REJECTED"
        ))
        db.commit()
        raise HTTPException(status_code=429, detail=rate_msg)
    
    # Layer 3: Validate location
    location_validator = LocationValidatorService()
    is_valid_loc, loc_msg, loc_score = location_validator.validate_location(
        citizen_id,
        sos_request.location_lat,
        sos_request.location_lon,
        db
    )
    
    if not is_valid_loc:
        db.add(SosFraudLog(
            citizen_id=citizen_id,
            violation_type="INVALID_LOCATION",
            reason=loc_msg,
            fraud_score=loc_score,
            action_taken="REJECTED"
        ))
        db.commit()
        raise HTTPException(status_code=400, detail=loc_msg)
    
    # Register device if new
    DeviceFingerprintService.register_device(
        citizen_id,
        sos_request.device_id,
        sos_request.device_info.dict(),
        db
    )
    
    # Layer 5: Calculate fraud score
    fraud_engine = FraudDetectionEngine()
    fraud_score, fraud_reasons, action = fraud_engine.calculate_fraud_score(
        citizen_id,
        {
            "incident_type": sos_request.incident_type,
            "description": sos_request.description,
            "photo_url": sos_request.photo_url
        },
        sos_request.device_info.dict(),
        {"lat": sos_request.location_lat, "lon": sos_request.location_lon},
        db
    )
    
    # Determine SOS status based on fraud score
    if fraud_score >= 80:
        status = "FAKE"
    elif fraud_score >= 60:
        status = "REPORTED"
    else:
        status = "REPORTED"
    
    # Create SOS record
    new_sos = SosRequest(
        citizen_id=citizen_id,
        incident_type=sos_request.incident_type,
        description=sos_request.description,
        photo_url=sos_request.photo_url,
        location_lat=sos_request.location_lat,
        location_lon=sos_request.location_lon,
        device_id=sos_request.device_id,
        ip_address=sos_request.device_info.ip_address,
        user_agent=sos_request.device_info.user_agent,
        fraud_score=fraud_score,
        status=status,
        timestamp=datetime.utcnow()
    )
    
    db.add(new_sos)
    
    # Log fraud analysis
    db.add(SosFraudLog(
        citizen_id=citizen_id,
        sos_request_id=None,  # Will be updated after flush
        violation_type="FRAUD_SCORE_ANALYSIS",
        reason=fraud_reasons,
        fraud_score=fraud_score,
        action_taken=action
    ))
    
    db.commit()
    db.refresh(new_sos)
    
    if fraud_score >= 80:
        raise HTTPException(
            status_code=400,
            detail="SOS rejected: Suspected fake or spam report"
        )
    
    # Broadcast to admin dashboard
    await broadcast_message({
        "type": "NEW_SOS",
        "sos_id": new_sos.id,
        "incident_type": new_sos.incident_type,
        "status": new_sos.status,
        "fraud_score": new_sos.fraud_score,
        "location": {"lat": new_sos.location_lat, "lon": new_sos.location_lon}
    })
    
    return SosReportResponse(
        sos_id=new_sos.id,
        status=status,
        fraud_score=fraud_score,
        message="SOS submitted successfully" if action == "INSTANT_ALERT" else "SOS submitted for admin review"
    )


@router.get("/sos/{sos_id}", response_model=SosDetailResponse)
async def get_sos_detail(
    sos_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get detailed SOS information"""
    
    sos = db.query(SosRequest).filter(SosRequest.id == sos_id).first()
    
    if not sos:
        raise HTTPException(status_code=404, detail="SOS not found")
    
    # Check authorization
    if current_user.role != "admin" and sos.citizen_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    return SosDetailResponse.from_orm(sos)


@router.get("/admin/pending_review")
async def get_pending_sos_review(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get SOS requests pending admin review (ADMIN ONLY)"""
    
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    pending = db.query(SosRequest).filter(
        SosRequest.status == "REPORTED",
        SosRequest.fraud_score >= 60
    ).all()
    
    return [SosDetailResponse.from_orm(sos) for sos in pending]


@router.get("/admin/fraud_logs")
async def get_fraud_logs(
    citizen_id: int = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get fraud logs for monitoring (ADMIN ONLY)"""
    
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    if citizen_id:
        logs = db.query(SosFraudLog).filter(
            SosFraudLog.citizen_id == citizen_id
        ).order_by(SosFraudLog.timestamp.desc()).all()
    else:
        logs = db.query(SosFraudLog).order_by(SosFraudLog.timestamp.desc()).limit(100).all()
    
    return [FraudLogResponse.from_orm(log) for log in logs]


@router.post("/admin/verify_sos/{sos_id}", response_model=AdminSosReviewResponse)
async def admin_verify_sos(
    sos_id: int,
    review_data: AdminSosReviewRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Admin approves or rejects SOS (ADMIN ONLY)"""
    
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    sos = db.query(SosRequest).filter(SosRequest.id == sos_id).first()
    
    if not sos:
        raise HTTPException(status_code=404, detail="SOS not found")
    
    if review_data.is_valid:
        sos.status = "VERIFIED"
        sos.is_verified = True
        message = "SOS verified and alert sent to responders"
        
        # Broadcast alert to responders
        await broadcast_message({
            "type": "SOS_VERIFIED",
            "sos_id": sos.id,
            "incident_type": sos.incident_type,
            "location": {"lat": sos.location_lat, "lon": sos.location_lon}
        })
    else:
        sos.status = "FAKE"
        message = "SOS marked as fake/spam"
        
        # Log fraudulent citizen
        citizen = db.query(User).filter(User.id == sos.citizen_id).first()
        if citizen:
            # Could implement reputation tracking here
            pass
    
    sos.admin_approved_by = current_user.id
    sos.admin_notes = review_data.notes
    sos.reviewed_at = datetime.utcnow()
    
    db.commit()
    db.refresh(sos)
    
    return AdminSosReviewResponse(
        sos_id=sos.id,
        status=sos.status,
        message=message,
        reviewed_at=sos.reviewed_at
    )


@router.get("/citizen/history")
async def get_citizen_sos_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get SOS submission history for current citizen"""
    
    sos_list = db.query(SosRequest).filter(
        SosRequest.citizen_id == current_user.id
    ).order_by(SosRequest.timestamp.desc()).all()
    
    return [SosDetailResponse.from_orm(sos) for sos in sos_list]
