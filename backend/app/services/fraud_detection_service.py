import hashlib
import redis
from datetime import datetime, timedelta
from geopy.distance import geodesic
from typing import Tuple
from sqlalchemy.orm import Session

from ..models.sos_fraud import SosRequest, SosFraudLog, DeviceFingerprint
from ..models.user import User


# Initialize Redis for rate limiting
try:
    redis_client = redis.Redis(host='localhost', port=6379, db=0, decode_responses=True)
    redis_client.ping()
except:
    redis_client = None  # Fallback if Redis unavailable


# Rate limiting rules
SOS_RATE_LIMITS = {
    "per_hour": 5,      # Max 5 SOS per hour
    "per_day": 20,      # Max 20 per day
    "cooldown": 300     # 5 min between requests
}

# Known valid city boundaries
CITY_BOUNDARIES = {
    "Coimbatore": {"lat": 11.0066, "lon": 76.9655, "radius_km": 50},
    "Chennai": {"lat": 13.0827, "lon": 80.2707, "radius_km": 50},
    "Bangalore": {"lat": 12.9716, "lon": 77.5946, "radius_km": 50},
    "Hyderabad": {"lat": 17.3850, "lon": 78.4867, "radius_km": 50},
    "Mumbai": {"lat": 19.0760, "lon": 72.8777, "radius_km": 50},
}

MAX_SPEED_KMPH = 200  # Human travel speed limit


class DeviceFingerprintService:
    """Handle device fingerprinting and trust scoring"""
    
    @staticmethod
    def generate_fingerprint(device_info: dict) -> str:
        """Create device ID from device properties"""
        fingerprint_data = f"{device_info.get('os')}:{device_info.get('browser')}:{device_info.get('model')}"
        return hashlib.sha256(fingerprint_data.encode()).hexdigest()
    
    @staticmethod
    def verify_device(citizen_id: int, device_id: str, db: Session) -> Tuple[bool, float]:
        """Check if device is trusted"""
        device = db.query(DeviceFingerprint).filter(
            DeviceFingerprint.citizen_id == citizen_id,
            DeviceFingerprint.device_id == device_id
        ).first()
        
        if not device:
            return False, 0.0  # Unknown device
        
        # Device used before - increase trust
        device.last_seen = datetime.utcnow()
        device.request_count += 1
        device.trust_score = min(100, device.trust_score + 10)
        db.commit()
        
        return True, device.trust_score
    
    @staticmethod
    def register_device(citizen_id: int, device_id: str, device_info: dict, db: Session):
        """Register new device"""
        existing = db.query(DeviceFingerprint).filter(
            DeviceFingerprint.device_id == device_id
        ).first()
        
        if not existing:
            new_device = DeviceFingerprint(
                citizen_id=citizen_id,
                device_id=device_id,
                device_name=device_info.get("device_name"),
                os=device_info.get("os"),
                browser=device_info.get("browser"),
                trust_score=50.0  # New devices start with medium trust
            )
            db.add(new_device)
            db.commit()


class RateLimitService:
    """Handle rate limiting for SOS submissions"""
    
    @staticmethod
    async def check_rate_limit(citizen_id: int) -> Tuple[bool, str]:
        """Check if citizen exceeded SOS rate limits"""
        if not redis_client:
            return True, "Rate limit OK (Redis unavailable)"
        
        try:
            # Check hourly limit
            hour_key = f"sos:hour:{citizen_id}:{datetime.utcnow().hour}"
            hour_count = redis_client.incr(hour_key)
            redis_client.expire(hour_key, 3600)
            
            if hour_count > SOS_RATE_LIMITS["per_hour"]:
                return False, f"Exceeded SOS limit ({SOS_RATE_LIMITS['per_hour']} per hour)"
            
            # Check daily limit
            day_key = f"sos:day:{citizen_id}:{datetime.utcnow().date()}"
            day_count = redis_client.incr(day_key)
            redis_client.expire(day_key, 86400)
            
            if day_count > SOS_RATE_LIMITS["per_day"]:
                return False, f"Exceeded daily SOS limit ({SOS_RATE_LIMITS['per_day']} per day)"
            
            # Check cooldown
            cooldown_key = f"sos:cooldown:{citizen_id}"
            if redis_client.exists(cooldown_key):
                return False, f"Please wait {SOS_RATE_LIMITS['cooldown']} seconds before next SOS"
            
            redis_client.setex(cooldown_key, SOS_RATE_LIMITS["cooldown"], "1")
            return True, "Rate limit OK"
        except Exception as e:
            return True, f"Rate limit check unavailable: {str(e)}"


class LocationValidatorService:
    """Validate GPS location authenticity"""
    
    @staticmethod
    def validate_location(citizen_id: int, 
                         current_lat: float, 
                         current_lon: float,
                         db: Session) -> Tuple[bool, str, float]:
        """Validate GPS location for authenticity"""
        
        fraud_score = 0.0
        
        # Check if location in valid city boundaries
        is_valid_location = False
        for city, bounds in CITY_BOUNDARIES.items():
            distance = geodesic(
                (bounds["lat"], bounds["lon"]),
                (current_lat, current_lon)
            ).km
            
            if distance <= bounds["radius_km"]:
                is_valid_location = True
                break
        
        if not is_valid_location:
            fraud_score += 40
            return False, "SOS location outside service area", fraud_score
        
        # Verify location didn't change too fast
        last_sos = db.query(SosRequest).filter(
            SosRequest.citizen_id == citizen_id
        ).order_by(SosRequest.timestamp.desc()).first()
        
        if last_sos:
            time_diff = (datetime.utcnow() - last_sos.timestamp).total_seconds() / 3600  # hours
            distance_diff = geodesic(
                (last_sos.location_lat, last_sos.location_lon),
                (current_lat, current_lon)
            ).km
            
            speed_kmph = distance_diff / time_diff if time_diff > 0 else 0
            
            if speed_kmph > MAX_SPEED_KMPH:
                fraud_score += 50
                return False, f"Impossible travel speed: {speed_kmph:.1f} km/h", fraud_score
        
        return True, "Location valid", fraud_score


class AccountHistoryAnalyzer:
    """Analyze user submission patterns"""
    
    @staticmethod
    def analyze_citizen_history(citizen_id: int, db: Session) -> float:
        """Calculate fraud score based on account history"""
        
        fraud_score = 0.0
        
        # Get user account age
        user = db.query(User).filter(User.id == citizen_id).first()
        if not user:
            return 50.0
        
        account_age_days = (datetime.utcnow() - user.created_at).days
        
        # New accounts are more suspicious
        if account_age_days < 7:
            fraud_score += 30
        elif account_age_days < 30:
            fraud_score += 15
        
        # Check SOS history for fake reports
        sos_history = db.query(SosRequest).filter(
            SosRequest.citizen_id == citizen_id,
            SosRequest.status.in_(["FAKE"])
        ).all()
        
        # Previous fake reports increase suspicion
        fake_count = len(sos_history)
        if fake_count > 0:
            fraud_score += min(40, fake_count * 10)
        
        # Check if user has made legitimate verified claims
        verified_sos = db.query(SosRequest).filter(
            SosRequest.citizen_id == citizen_id,
            SosRequest.status == "VERIFIED"
        ).all()
        
        if verified_sos:
            fraud_score = max(0, fraud_score - 20)  # Reduce score for trusted users
        
        return fraud_score


class FraudDetectionEngine:
    """Main fraud detection engine"""
    
    @staticmethod
    def calculate_fraud_score(citizen_id: int,
                             incident_data: dict,
                             device_info: dict,
                             location_data: dict,
                             db: Session) -> Tuple[float, str, str]:
        """Calculate overall fraud score (0-100)"""
        
        total_fraud_score = 0.0
        reasons = []
        
        # Component 1: Account history (0-40 points)
        account_score = AccountHistoryAnalyzer.analyze_citizen_history(citizen_id, db)
        total_fraud_score += account_score
        if account_score > 20:
            reasons.append(f"Suspicious account history: +{account_score:.1f}")
        
        # Component 2: Device fingerprint (0-20 points)
        is_trusted, trust_score = DeviceFingerprintService.verify_device(
            citizen_id, 
            device_info.get("device_id", ""), 
            db
        )
        if not is_trusted:
            total_fraud_score += 20
            reasons.append("Unknown device: +20")
        
        # Component 3: Location validation (0-50 points)
        is_valid_loc, loc_msg, loc_score = LocationValidatorService.validate_location(
            citizen_id,
            location_data.get("lat"),
            location_data.get("lon"),
            db
        )
        total_fraud_score += loc_score
        if loc_score > 0:
            reasons.append(f"Location anomaly: +{loc_score}")
        
        # Component 4: Description quality (0-15 points)
        incident_desc = incident_data.get("description", "").strip()
        if len(incident_desc) < 10:
            total_fraud_score += 15
            reasons.append("Vague description: +15")
        elif len(incident_desc) < 20:
            total_fraud_score += 5
            reasons.append("Short description: +5")
        
        # Component 5: Attachment validation (0-10 points)
        if not incident_data.get("photo_url"):
            total_fraud_score += 5
            reasons.append("No photo evidence: +5")
        
        # Cap score at 100
        total_fraud_score = min(100.0, max(0.0, total_fraud_score))
        
        # Determine action based on score
        if total_fraud_score >= 80:
            action = "REJECTED"
        elif total_fraud_score >= 60:
            action = "ADMIN_REVIEW"
        else:
            action = "INSTANT_ALERT"
        
        reason_text = " | ".join(reasons) if reasons else "No fraud indicators detected"
        
        return total_fraud_score, " | ".join(reasons), action
