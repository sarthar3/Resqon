# ResQon API Flow & Connection Guide

## 🔗 Complete User Journey with API Calls

---

## 1️⃣ Welcome Page Entry

```
Browser Load
    ↓
GET http://localhost:5173/ 
    ↓
App.tsx renders <Home />
    ↓
useAuth() hook checks localStorage for auth_token
    ├─ Token exists & valid
    │   └─ useEffect() auto-redirects to /{role}
    │
    └─ No token or expired
        └─ Display Welcome page with Sign In / Register buttons
```

---

## 2️⃣ Registration Flow

### **User Action**: User clicks "Register" button

```
Frontend: User → /auth/register page
         ▼
    User fills form:
    • Name: "John Doe"
    • Phone: "+919876543210"
    • Password: "SecurePass123"
    • Role: "citizen" (or "rescue")
    • Department: (optional, only for rescue)
         ▼
    Form validation:
    ✓ Name not empty
    ✓ Phone format valid
    ✓ Password >= 8 chars
    ✓ Password confirmation matches
         ▼
    [REGISTER BUTTON CLICKED]
         ▼
Backend API Call:

┌─────────────────────────────────────────────────────┐
│ POST /api/auth/register                             │
├─────────────────────────────────────────────────────┤
│ Request Headers:                                    │
│ {                                                   │
│   "Content-Type": "application/json"                │
│ }                                                   │
│                                                     │
│ Request Body:                                       │
│ {                                                   │
│   "name": "John Doe",                               │
│   "phone": "+919876543210",                         │
│   "password": "SecurePass123",                      │
│   "role": "citizen",                                │
│   "department": null                                │
│ }                                                   │
└─────────────────────────────────────────────────────┘
         ▼
Backend Processing:
    1. Check if user with this phone exists
       ├─ If exists: Return 400 "User already exists"
       └─ If not: Continue
    
    2. Hash password using bcrypt
       └─ "SecurePass123" → "$2b$12$...(hashed)"
    
    3. Create new User record:
       {
         id: auto-increment,
         name: "John Doe",
         phone: "+919876543210",
         password: "$2b$12$...",
         role: "citizen",
         is_verified: true,
         is_approved: true  (citizens auto-approved)
       }
    
    4. Generate JWT token:
       Header: { "alg": "HS256", "typ": "JWT" }
       Payload: {
         "sub": "1",
         "role": "citizen",
         "exp": 1710363893
       }
       Signature: HMACSHA256(header.payload, SECRET_KEY)

Backend Response:

┌─────────────────────────────────────────────────────┐
│ HTTP 200 OK                                         │
├─────────────────────────────────────────────────────┤
│ Response Body:                                      │
│ {                                                   │
│   "token": "eyJhbGc...(JWT TOKEN)...xyz",          │
│   "user": {                                         │
│     "id": 1,                                        │
│     "name": "John Doe",                             │
│     "phone": "+919876543210",                       │
│     "role": "citizen",                              │
│     "department": null                              │
│   }                                                 │
│ }                                                   │
└─────────────────────────────────────────────────────┘
         ▼
Frontend Processing:
    1. Store token in localStorage
       └─ localStorage.setItem('auth_token', 'eyJhbGc...')
    
    2. Store user in localStorage
       └─ localStorage.setItem('auth_user', JSON.stringify(user))
    
    3. Update Zustand auth store
       ├─ isAuthenticated: true
       ├─ user: { id, name, phone, role }
       └─ token: 'eyJhbGc...'
    
    4. Initialize WebSocket connection
       └─ connectWebSocket(token)
    
    5. Redirect based on role:
       └─ if (role === 'citizen') navigate('/citizen')
         └─ if (role === 'rescue') navigate('/rescue')
         └─ else navigate('/')
         ▼
User is now in: /citizen (SOS Page) ✅
```

---

## 3️⃣ Login Flow

### **User Action**: User clicks "Sign In" button

```
Frontend: User → /auth/login page
         ▼
    User fills form:
    • Phone: "+919876543210"
    • Password: "SecurePass123"
         ▼
    Form validation:
    ✓ Phone not empty
    ✓ Password not empty
         ▼
    [LOGIN BUTTON CLICKED]
         ▼
Backend API Call:

┌─────────────────────────────────────────────────────┐
│ POST /api/auth/login                                │
├─────────────────────────────────────────────────────┤
│ Request Headers:                                    │
│ {                                                   │
│   "Content-Type": "application/json"                │
│ }                                                   │
│                                                     │
│ Request Body:                                       │
│ {                                                   │
│   "phone": "+919876543210",                         │
│   "password": "SecurePass123"                       │
│ }                                                   │
└─────────────────────────────────────────────────────┘
         ▼
Backend Processing:
    1. Query database for user with phone
       ├─ If not found: Return 401 "Invalid credentials"
       └─ If found: Continue
    
    2. Verify password using bcrypt.verify()
       ├─ If not match: Return 401 "Invalid credentials"
       └─ If match: Continue
    
    3. Check is_verified status
       ├─ If false: Return 403 "OTP not verified"
       └─ If true: Continue
    
    4. Check is_approved status (for rescue role)
       ├─ If rescue && not approved: Return 403 "Waiting admin approval"
       └─ If approved or citizen: Continue
    
    5. Generate JWT token:
       └─ (same as registration)

Backend Response:

┌─────────────────────────────────────────────────────┐
│ HTTP 200 OK                                         │
├─────────────────────────────────────────────────────┤
│ Response Body:                                      │
│ {                                                   │
│   "token": "eyJhbGc...(JWT TOKEN)...abc",          │
│   "user": {                                         │
│     "id": 1,                                        │
│     "name": "John Doe",                             │
│     "phone": "+919876543210",                       │
│     "role": "citizen",                              │
│     "department": null                              │
│   }                                                 │
│ }                                                   │
└─────────────────────────────────────────────────────┘
         ▼
Frontend Processing:
    1. Store token & user (same as registration)
    2. Update auth store
    3. Redirect based on role
         ▼
User is now authenticated ✅
```

---

## 4️⃣ SOS Emergency Reporting (Citizen)

### **User Action**: Citizen clicks "Report Emergency" button

```
Frontend: /citizen (SOS Page)
         ▼
    User fills SOS form:
    • Emergency Type: "Medical Emergency"
    • Description: "Person injured in accident"
    • Severity: 0.8
         ▼
    System captures device data:
    • GPS Location: { lat: 28.7041, lng: 77.1025, accuracy: 15m }
    • Battery: { level: 45%, charging: false }
    • Network: { online: true, type: "4g" }
    • Photo: (optional attachment)
         ▼
    [REPORT EMERGENCY BUTTON CLICKED]
         ▼
Backend API Call:

┌─────────────────────────────────────────────────────┐
│ POST /api/report-emergency                          │
├─────────────────────────────────────────────────────┤
│ Request Headers:                                    │
│ {                                                   │
│   "Authorization": "Bearer eyJhbGc...",             │
│   "Content-Type": "multipart/form-data"             │
│ }                                                   │
│                                                     │
│ Request Body (FormData):                            │
│ ├─ emergencyType: "Medical Emergency"               │
│ ├─ description: "Person injured in accident"        │
│ ├─ location: "{lat, lng, accuracy}"                 │
│ ├─ severity: "0.8"                                  │
│ ├─ batteryLevel: "45"                               │
│ ├─ networkStatus: "4g"                              │
│ └─ photo: (binary image file)                       │
└─────────────────────────────────────────────────────┘
         ▼
Backend Processing:
    1. Verify JWT token in Authorization header
       ├─ If invalid: Return 401 "Unauthorized"
       └─ If valid: Extract user_id from token payload
    
    2. Extract user location data
    
    3. Save photo file (if provided)
    
    4. Create SOS/Incident record:
       {
         user_id: 1,
         incident_type: "Medical Emergency",
         description: "Person injured in accident",
         lat: 28.7041,
         lng: 77.1025,
         location: "Raj Nagar, Delhi",
         severity: 0.8,
         priority: "CRITICAL",
         status: "PENDING",
         battery_level: 45,
         network_status: "4g",
         photo_url: "/uploads/incident_123.jpg",
         created_at: 2024-03-13T10:30:45Z
       }
    
    5. Run ML risk model to assess incident
       └─ Calculates risk_score based on:
          • Location (high-risk zones?)
          • Severity level
          • Time of day
          • Historical patterns
    
    6. Find nearby responders (within 5km radius)
       ├─ Query responders table with geospatial query
       └─ Get ambulances, fire trucks, police within radius
    
    7. Broadcast to responders via WebSocket
       └─ emit('new_incident', incident_data)

Backend Response:

┌─────────────────────────────────────────────────────┐
│ HTTP 201 CREATED                                    │
├─────────────────────────────────────────────────────┤
│ Response Body:                                      │
│ {                                                   │
│   "id": "INC0001",                                  │
│   "emergencyType": "Medical Emergency",             │
│   "description": "Person injured in accident",      │
│   "latitude": 28.7041,                              │
│   "longitude": 77.1025,                             │
│   "severity": 0.8,                                  │
│   "priority": "CRITICAL",                           │
│   "status": "PENDING",                              │
│   "createdAt": "2024-03-13T10:30:45Z",             │
│   "photo_url": "/uploads/incident_123.jpg",        │
│   "nearbyResponders": [                             │
│     {                                               │
│       "id": "R001",                                 │
│       "name": "Ambulance Team 1",                   │
│       "type": "Ambulance",                          │
│       "distance": 1.2,                              │
│       "eta": 4                                      │
│     },                                              │
│     ...                                             │
│   ]                                                 │
│ }                                                   │
└─────────────────────────────────────────────────────┘
         ▼
Frontend Processing:
    1. Display success message
    2. Show incident tracking
    3. Update recent incidents list
    4. Real-time map updates via WebSocket
         ▼
Incident Created ✅
Responders Notified ✅
```

---

## 5️⃣ Rescue Team Dashboard (Real-time Monitoring)

### **User Action**: Rescue team member logs in

```
Frontend: Login → /rescue (Rescue Dashboard)
         ▼
    Dashboard loads
         ▼
Backend API Calls (3 parallel requests):

1️⃣ GET /api/incidents

┌─────────────────────────────────────────────────────┐
│ GET /api/incidents                                  │
├─────────────────────────────────────────────────────┤
│ Request Headers:                                    │
│ {                                                   │
│   "Authorization": "Bearer eyJhbGc...",             │
│   "Content-Type": "application/json"                │
│ }                                                   │
└─────────────────────────────────────────────────────┘
         ▼
Backend Response:

┌─────────────────────────────────────────────────────┐
│ HTTP 200 OK                                         │
├─────────────────────────────────────────────────────┤
│ Response Body:                                      │
│ [                                                   │
│   {                                                 │
│     "id": "INC0001",                                │
│     "type": "Medical Emergency",                    │
│     "location": "Raj Nagar, Delhi",                 │
│     "priority": "CRITICAL",                         │
│     "severity": 0.8,                                │
│     "assignedTo": "Ambulance Team 1",               │
│     "status": "PENDING",                            │
│     "time": "10:30 AM",                             │
│     "latitude": 28.7041,                            │
│     "longitude": 77.1025,                           │
│     "description": "Person injured in accident"     │
│   },                                                │
│   ...                                               │
│ ]                                                   │
└─────────────────────────────────────────────────────┘

2️⃣ GET /api/responders

┌─────────────────────────────────────────────────────┐
│ GET /api/responders                                 │
├─────────────────────────────────────────────────────┤
│ Response Body:                                      │
│ [                                                   │
│   {                                                 │
│     "id": "R001",                                   │
│     "name": "Ambulance Team 1",                     │
│     "type": "Ambulance",                            │
│     "status": "ACTIVE",                             │
│     "distance": 1.2,                                │
│     "eta": 4,                                       │
│     "efficiency": 96                                │
│   },                                                │
│   ...                                               │
│ ]                                                   │
└─────────────────────────────────────────────────────┘

3️⃣ GET /api/analytics

┌─────────────────────────────────────────────────────┐
│ GET /api/analytics                                  │
├─────────────────────────────────────────────────────┤
│ Response Body:                                      │
│ {                                                   │
│   "predictedIncidents": 18,                         │
│   "highRiskZones": ["Zone A", "Zone C"],            │
│   "floodRisk": "HIGH",                              │
│   "avgResponseTime": 5.2,                           │
│   "incidents_today": 12,                            │
│   "active_responders": 8,                           │
│   "resource_utilization": 0.75                      │
│ }                                                   │
└─────────────────────────────────────────────────────┘

         ▼
Frontend Processing:
    1. Transform API data to dashboard format
    2. Update incidents list
    3. Update responders status
    4. Render maps with incident markers
    5. Establish WebSocket connection for real-time updates
         ▼
Dashboard Rendered ✅
Real-time Updates Active ✅
```

### **Update Incident Status**

```
Rescue team clicks on incident: "Assign Responder"
         ▼
Backend API Call:

┌─────────────────────────────────────────────────────┐
│ PATCH /api/incidents/INC0001                        │
├─────────────────────────────────────────────────────┤
│ Request Headers:                                    │
│ {                                                   │
│   "Authorization": "Bearer eyJhbGc...",             │
│   "Content-Type": "application/json"                │
│ }                                                   │
│                                                     │
│ Request Body:                                       │
│ {                                                   │
│   "status": "ASSIGNED",                             │
│   "assignedTo": "R001",                             │
│   "dispatched_at": "2024-03-13T10:32:00Z"          │
│ }                                                   │
└─────────────────────────────────────────────────────┘
         ▼
Backend Processing:
    1. Verify JWT token
    2. Check user has permission (rescue/admin)
    3. Update incident status in database
    4. Notify responder via WebSocket
    5. Create audit log entry
         ▼
Backend Response:

┌─────────────────────────────────────────────────────┐
│ HTTP 200 OK                                         │
├─────────────────────────────────────────────────────┤
│ Response Body:                                      │
│ {                                                   │
│   "message": "Incident status updated",             │
│   "incident": {                                     │
│     "id": "INC0001",                                │
│     "status": "ASSIGNED",                           │
│     "assignedTo": "R001",                           │
│     "dispatched_at": "2024-03-13T10:32:00Z"        │
│   }                                                 │
│ }                                                   │
└─────────────────────────────────────────────────────┘
         ▼
Frontend Processing:
    1. Update incident in state
    2. Show success notification
    3. Trigger real-time map update
         ▼
Incident Status Updated ✅
Responder Notified ✅
```

---

## 6️⃣ Real-time WebSocket Communication

### **WebSocket Event Flow**

```
Frontend Connect:
    1. After login, establish WebSocket connection
       └─ ws://localhost:8000/ws?token=eyJhbGc...
    
    2. Backend validates token
    
    3. Add user connection to ConnectionManager
       └─ Tracks: user_id, role, socket connection

         ▼

New Incident Created:
    1. Backend emits to all rescue responders:
       └─ event: 'new_incident'
       └─ data: { incident_data, nearbyResponders }
    
    2. Frontend receives and updates dashboard in real-time
       └─ Add new incident to list
       └─ Play notification sound
       └─ Show toast message

         ▼

Incident Status Updated:
    1. Backend emits to citizen and all responders:
       └─ event: 'incident_status_updated'
       └─ data: { incidentId, newStatus, timestamp }
    
    2. All clients receive update instantly

         ▼

Responder Location Update:
    1. Responder sends location every 5 seconds:
       └─ event: 'responder_location_update'
       └─ data: { responderId, lat, lng, accuracy }
    
    2. Backend updates responder location in cache
    3. Broadcasts to all dashboard viewers
    4. Maps show real-time responder movement

         ▼

Dispatch Order Created:
    1. Rescue team creates dispatch order:
       └─ POST /api/dispatch
       └─ { incidentId, responderId }
    
    2. Backend emits to responder:
       └─ event: 'dispatch_order'
       └─ data: { dispatchId, incident, directions }
    
    3. Responder app receives and:
       ├─ Accept/Reject dispatch
       ├─ Show turn-by-turn navigation
       └─ Track journey

WebSocket Connection Error Handling:
    ├─ Connection drops → Auto-reconnect with backoff
    ├─ Token expires → Force login
    ├─ Invalid token → Disconnect & clear auth
    └─ Server error → Degraded mode (polling fallback)
```

---

## 7️⃣ Logout Flow

### **User Action**: User clicks "Logout" button

```
Frontend Button Click
         ▼
Call auth.logout()
         ▼
Backend API Call:

┌─────────────────────────────────────────────────────┐
│ POST /api/auth/logout                               │
├─────────────────────────────────────────────────────┤
│ Request Headers:                                    │
│ {                                                   │
│   "Authorization": "Bearer eyJhbGc...",             │
│ }                                                   │
└─────────────────────────────────────────────────────┘
         ▼
Backend Processing:
    1. Verify JWT token
    2. Add token to blacklist (if implemented)
    3. Close WebSocket connections
    4. Clear user session
         ▼
Backend Response:

┌─────────────────────────────────────────────────────┐
│ HTTP 200 OK                                         │
├─────────────────────────────────────────────────────┤
│ Response Body:                                      │
│ {                                                   │
│   "message": "Logged out successfully"              │
│ }                                                   │
└─────────────────────────────────────────────────────┘
         ▼
Frontend Processing:
    1. Disconnect WebSocket
    2. Clear localStorage
       ├─ Remove auth_token
       └─ Remove auth_user
    3. Update Zustand store
       ├─ isAuthenticated = false
       ├─ user = null
       └─ token = null
    4. Redirect to home page (/)
         ▼
User is logged out ✅
Token is invalidated ✅
```

---

## 📊 API Summary Table

| Method | Endpoint | Auth Required | Request | Response |
|--------|----------|---------------|---------|----------|
| POST | /api/auth/register | ❌ | RegisterRequest | { token, user } |
| POST | /api/auth/login | ❌ | LoginRequest | { token, user } |
| GET | /api/auth/me | ✅ JWT | - | { user } |
| POST | /api/auth/logout | ✅ JWT | - | { message } |
| POST | /api/report-emergency | ✅ JWT | SOSRequest | { incident } |
| GET | /api/incidents | ✅ JWT | - | [Incident] |
| GET | /api/incidents/{id} | ✅ JWT | - | { incident } |
| PATCH | /api/incidents/{id} | ✅ JWT | StatusUpdate | { incident } |
| GET | /api/incidents/my | ✅ JWT | - | [Incident] |
| GET | /api/incidents/nearby | ✅ JWT | lat,lng,radius | [Incident] |
| GET | /api/analytics | ✅ JWT | - | { analytics } |
| POST | /api/dispatch | ✅ JWT | DispatchRequest | { dispatch } |
| GET | /api/dispatch/{id} | ✅ JWT | - | { dispatch } |
| PATCH | /api/dispatch/{id} | ✅ JWT | StatusUpdate | { dispatch } |
| GET | /api/responders | ✅ JWT | - | [Responder] |
| GET | /api/responders/nearby | ✅ JWT | lat,lng,radius | [Responder] |
| POST | /api/responders/register | ✅ JWT | ResponderRequest | { responder } |
| PATCH | /api/responders/status | ✅ JWT | StatusUpdate | { responder } |

---

## 🔐 JWT Token Structure

```javascript
Header: {
  "alg": "HS256",
  "typ": "JWT"
}

Payload: {
  "sub": "1",           // user_id
  "role": "citizen",    // user's role
  "exp": 1710363893,    // expiration timestamp
  "iat": 1710277493,    // issued at
  "jti": "abc123"       // unique token id
}

Signature: HMACSHA256(
  base64UrlEncode(header) + "." + 
  base64UrlEncode(payload),
  SECRET_KEY
)
```

Token Storage:
```javascript
localStorage.getItem('auth_token')
// Returns: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxIiwicm9sZSI6ImNpdGl6ZW4ifQ.abc123"
```

Token Usage in Requests:
```javascript
headers: {
  "Authorization": "Bearer eyJhbGc..."
}
```

---

## ✅ Connection Verification

All connections are properly configured:
- ✅ Frontend API URL: `http://localhost:8000`
- ✅ Frontend WS URL: `ws://localhost:8000`
- ✅ Backend CORS: Enabled for all origins
- ✅ JWT Validation: Implemented on all protected endpoints
- ✅ Token Refresh: Auto-refresh on 401 error
- ✅ Error Handling: Global error handlers with 401 redirect

---

**Generated**: March 13, 2026  
**ResQon Emergency Response Network**
