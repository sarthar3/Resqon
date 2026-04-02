# RESQON-AI Anti-Fake SOS Validation System

## Overview

The **Anti-Fake SOS Validation System** is a multi-layer fraud detection system that prevents false, spam, and malicious SOS emergency reports while maintaining system integrity and rapid response to genuine emergencies.

---

## System Architecture

```
Citizen submits SOS
        ↓
Device Fingerprinting Check (Layer 1)
        ↓
Rate Limiting Validation (Layer 2)
        ↓
Location Verification (Layer 3)
        ↓
Account History Analysis (Layer 4)
        ↓
Fraud Scoring Algorithm (Layer 5)
        ↓
Decision Engine
    ├─ Fraud Score ≥ 80 → AUTO REJECT
    ├─ Fraud Score 60-80 → ADMIN REVIEW
    └─ Fraud Score < 60 → INSTANT ALERT
```

---

## Layer 1: Device Fingerprinting

**Purpose:** Verify device legitimacy and track trusted devices

**Implementation:**
- Generate unique device ID from: OS, Browser, Device Memory
- Track device registration date
- Maintain trust score (0-100)
- Detect suspicious devices

**Score Impact:** +20 points for unknown devices

**Database Table:** `device_fingerprints`
```
- device_id (unique fingerprint)
- citizen_id (user)
- os, browser, device_name
- trust_score (increases with usage)
- first_seen, last_seen
- request_count
```

---

## Layer 2: Rate Limiting

**Purpose:** Prevent spam SOS submissions

**Rules:**
- Maximum 5 SOS per hour per user
- Maximum 20 SOS per day per user
- 5-minute cooldown between submissions

**Implementation:** Redis-based rate limiting
```
Key: sos:hour:{citizen_id}:{hour}
Key: sos:day:{citizen_id}:{date}
Key: sos:cooldown:{citizen_id}
```

**Score Impact:** Auto-reject if limits exceeded

---

## Layer 3: Location Validation

**Purpose:** Verify GPS location authenticity

**Coverage Areas:**
- Coimbatore (11.0066°N, 76.9655°E)
- Chennai (13.0827°N, 80.2707°E)
- Bangalore (12.9716°N, 77.5946°E)
- Hyderabad (17.3850°N, 78.3867°E)
- Mumbai (19.0760°N, 72.8777°E)

**Validations:**
1. Location within 50km service radius
2. Maximum travel speed 200 km/h (detects impossible movement)
3. Prevents location spoofing

**Score Impact:**
- Out-of-service area: +40 points
- Impossible travel speed: +50 points

---

## Layer 4: Account History Analysis

**Purpose:** Assess user trustworthiness

**Factors:**
- Account age:
  - < 7 days: +30 points
  - < 30 days: +15 points
- Previous fake reports: +10 points per fake
- Verified legitimate reports: -20 points

**Database Query:**
```sql
SELECT COUNT(*) as fake_count
FROM sos_requests
WHERE citizen_id = ? AND status = 'FAKE'
```

---

## Layer 5: Fraud Scoring Algorithm

**Total Score Components:**

| Component | Max Points | Details |
|-----------|-----------|---------|
| Account History | 40 | Age, reputation, history |
| Device Fingerprint | 20 | Device trust level |
| Location Validation | 50 | GPS authenticity |
| Description Quality | 15 | Min 10 characters |
| Photo Evidence | 10 | Attachment presence |
| **Total** | **100** | **Fraud Risk Score** |

**Calculation Example:**
```
New account (new user, < 7 days):    +30
Unknown device (first submission):    +20
Location valid (within service area):  +0
Vague description (< 20 chars):       +5
NO photo attached:                    +5
─────────────────────────────────────────
Total Fraud Score:                    60 → ADMIN_REVIEW
```

---

## Decision Engine

```
Fraud Score 0-59:    ✅ INSTANT_ALERT
                     → Send to responders immediately
                     → Real-time dashboard alert
                     → WebSocket broadcast

Fraud Score 60-79:   ⏳ ADMIN_REVIEW
                     → Queue for admin review
                     → Flag as suspicious
                     → Await admin verification

Fraud Score 80-100:  ❌ AUTO_REJECTED
                     → Reject SOS automatically
                     → Log violation
                     → Notify user of rejection
```

---

## Database Schema

### SOS_REQUESTS
```sql
CREATE TABLE sos_requests (
    id SERIAL PRIMARY KEY,
    citizen_id INT FOREIGN KEY,
    incident_type VARCHAR(50),
    description TEXT,
    photo_url VARCHAR(500),
    location_lat FLOAT,
    location_lon FLOAT,
    device_id VARCHAR(255),
    ip_address VARCHAR(50),
    user_agent TEXT,
    fraud_score FLOAT,
    is_verified BOOLEAN DEFAULT FALSE,
    status VARCHAR(20) -- REPORTED, VERIFIED, FAKE, RESOLVED, CLOSED
    admin_approved_by INT FOREIGN KEY,
    admin_notes TEXT,
    reviewed_at TIMESTAMP,
    timestamp TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### SOS_FRAUD_LOGS
```sql
CREATE TABLE sos_fraud_logs (
    id SERIAL PRIMARY KEY,
    citizen_id INT FOREIGN KEY,
    sos_request_id INT FOREIGN KEY,
    violation_type VARCHAR(50),
    reason TEXT,
    fraud_score FLOAT,
    action_taken VARCHAR(20),
    timestamp TIMESTAMP DEFAULT NOW()
);
```

### DEVICE_FINGERPRINTS
```sql
CREATE TABLE device_fingerprints (
    id SERIAL PRIMARY KEY,
    citizen_id INT FOREIGN KEY,
    device_id VARCHAR(255) UNIQUE,
    device_name VARCHAR(100),
    os VARCHAR(100),
    browser VARCHAR(100),
    trust_score FLOAT DEFAULT 0,
    first_seen TIMESTAMP DEFAULT NOW(),
    last_seen TIMESTAMP DEFAULT NOW(),
    request_count INT DEFAULT 0
);
```

---

## API Endpoints

### Submit SOS
```
POST /api/incidents/report_sos

Request:
{
    "incident_type": "Medical",
    "description": "Car accident with injuries",
    "photo_url": "base64_image_data",
    "location_lat": 13.0827,
    "location_lon": 80.2707,
    "device_id": "abc123xyz",
    "device_info": {
        "device_id": "abc123xyz",
        "os": "Android",
        "browser": "Chrome",
        "model": "Memory: 4GB",
        "ip_address": "192.168.1.1",
        "user_agent": "..."
    }
}

Response (Success - Score < 80):
{
    "sos_id": 12345,
    "status": "REPORTED",
    "fraud_score": 45.2,
    "message": "SOS submitted successfully"
}

Response (Rejected - Score ≥ 80):
HTTP 400
{
    "detail": "SOS rejected: Suspected fake or spam report"
}
```

### Get Pending SOS for Admin
```
GET /api/incidents/admin/pending_review

Response:
[
    {
        "id": 12345,
        "citizen_id": 789,
        "incident_type": "Medical",
        "description": "...",
        "location_lat": 13.0827,
        "location_lon": 80.2707,
        "fraud_score": 65.5,
        "is_verified": false,
        "status": "REPORTED",
        "timestamp": "2026-03-12T10:30:00"
    }
]
```

### Admin Review SOS
```
POST /api/incidents/admin/verify_sos/{sos_id}

Request:
{
    "is_valid": true,
    "notes": "Verified with citizen. Genuine medical emergency."
}

Response:
{
    "sos_id": 12345,
    "status": "VERIFIED",
    "message": "SOS verified and alert sent to responders",
    "reviewed_at": "2026-03-12T10:35:00"
}
```

### Get Fraud Logs
```
GET /api/incidents/admin/fraud_logs?citizen_id=789

Response:
[
    {
        "id": 1,
        "citizen_id": 789,
        "violation_type": "RATE_LIMIT_EXCEEDED",
        "reason": "Exceeded SOS limit (5 per hour)",
        "fraud_score": 50.0,
        "action_taken": "REJECTED",
        "timestamp": "2026-03-12T10:20:00"
    }
]
```

---

## Frontend Implementation

### Key Features

**1. Device Fingerprinting**
```javascript
const getDeviceFingerprint = () => {
  return {
    device_id: localStorage.getItem("device_id") || crypto.randomUUID(),
    os: navigator.platform,
    browser: navigator.userAgent,
    model: navigator.deviceMemory ? `${navigator.deviceMemory}GB` : "unknown"
  }
}
```

**2. Location Detection**
```javascript
navigator.geolocation.getCurrentPosition((position) => {
  const { latitude, longitude } = position.coords;
  // Send to backend
})
```

**3. Form Validation**
- Description: Minimum 10 characters
- Incident type: Required selection
- Location: Auto-detected GPS
- Photo: Recommended (not required)

**4. Shake Detection**
```javascript
window.addEventListener("devicemotion", (event) => {
  const acceleration = event.accelerationIncludingGravity;
  const totalForce = Math.sqrt(x*x + y*y + z*z);
  if (totalForce > 15) {
    // Trigger quick SOS
  }
})
```

---

## Admin Dashboard Features

**SOS Review Panel:**
- Display pending SOS requests
- Show fraud risk level (Low/Medium/High)
- View detailed SOS information
- Accept/Reject with notes
- History of all reviews

**Fraud Monitoring:**
- View fraud logs
- Filter by citizen
- Identify repeat offenders
- System statistics

---

## Testing Guide

### Test Case 1: Genuine Emergency
**Expected Result:** Auto-approved (score < 60)

```
- Device: Trusted (previous SOS)
- Rate: OK (< 5/hour)
- Location: Valid (within service area)
- Description: Detailed (> 20 characters)
- Photo: Attached
Result: ✅ INSTANT_ALERT
```

### Test Case 2: Suspicious Report
**Expected Result:** Flagged for review (score 60-80)

```
- Device: Unknown (first device)
- Rate: OK
- Location: Valid
- Description: Vague (< 20 characters)
- Photo: Not attached
Result: ⏳ ADMIN_REVIEW
```

### Test Case 3: Obvious Fake
**Expected Result:** Auto-rejected (score ≥ 80)

```
- Device: Unknown
- Rate: EXCEEDED (15 SOS in 1 hour)
- Location: Out of service area
- Description: Vague (< 10 characters)
- Photo: Not attached
Result: ❌ AUTO_REJECTED
```

### Test Case 4: Spam Detection
**Expected Result:** Rate limit exceeded

```
- Send 6 SOS within 1 minute
- 6th submission fails
Result: ❌ RATE_LIMIT_EXCEEDED
```

---

## Security Considerations

**Legal Implications:**
- False SOS reports are criminal in most jurisdictions
- System logs all submissions for legal investigation
- Admin review provides evidence trail

**Privacy:**
- Device fingerprinting is anonymized
- Location data only stored with SOS
- No continuous tracking

**Performance:**
- Fraud scoring < 100ms
- Rate limiting < 10ms
- Location validation < 50ms

---

## Deployment Checklist

- [ ] Install dependencies: `pip install redis geopy requests`
- [ ] Configure Redis connection
- [ ] Update database migrations
- [ ] Create new tables: sos_requests, sos_fraud_logs, device_fingerprints
- [ ] Deploy backend API endpoints
- [ ] Update frontend SOS form component
- [ ] Create admin review dashboard
- [ ] Test all fraud detection layers
- [ ] Set up admin access controls
- [ ] Configure WebSocket broadcasting

---

## Monitoring & Alerts

**Admin Alerts:**
- Fraud score > 75: Immediate admin notification
- Rate limit violations: Log event
- Unknown device submissions: Flag for pattern analysis
- Multiple rapid rejections: Investigate user account

---

## Future Enhancements

1. **Machine Learning:** Train model on historical SOS data
2. **Image Analysis:** Use CV to detect fake/real photos
3. **NLP Analysis:** Analyze description text for authenticity
4. **Behavioral Analytics:** Track user patterns over time
5. **Integration with authorities:** Share fraud data with law enforcement
6. **AI severity classification:** Improve priority assignment

---

## Contact & Support

For questions about the anti-fake SOS system, contact the development team.

System Version: 1.0
Last Updated: March 12, 2026
