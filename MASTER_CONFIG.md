# ResQon - Master Configuration & Reference

---

## 📋 Complete System Overview

```
RESQON EMERGENCY RESPONSE NETWORK
├── Frontend (React 18 + TypeScript)
│   ├── Homepage (/frontend/src/pages/Home.tsx)
│   ├── Registration (/frontend/src/pages/Register.tsx)
│   ├── Login (/frontend/src/pages/Login.tsx)
│   ├── Citizen SOS (/frontend/src/pages/SOS.tsx)
│   └── Rescue Dashboard (/frontend/src/pages/RescueDashboard.tsx)
│
├── Backend (FastAPI + SQLAlchemy)
│   ├── Auth Router (/backend/app/routers/auth.py)
│   ├── SOS Router (/backend/app/routers/sos.py)
│   ├── Incidents Router (/backend/app/routers/incidents.py)
│   ├── User Model (/backend/app/models/user.py)
│   └── SOS Model (/backend/app/models/sos.py)
│
└── Shared Infrastructure
    ├── JWT Authentication
    ├── WebSocket Real-time Updates
    ├── Geolocation Services
    └── Device Status Monitoring
```

---

## 🎯 Page Routes & Status

### **PUBLIC PAGES (No Authentication Required)**

| Page | Route | File | Status |
|------|-------|------|--------|
| Welcome/Home | `/` | [Home.tsx](frontend/src/pages/Home.tsx) | ✅ Ready |
| Registration | `/auth/register` | [Register.tsx](frontend/src/pages/Register.tsx) | ✅ Ready |
| Login | `/auth/login` | [Login.tsx](frontend/src/pages/Login.tsx) | ✅ Ready |

### **PROTECTED PAGES (Authentication Required)**

| Page | Route | File | Role | Status |
|------|-------|------|------|--------|
| SOS Emergency | `/citizen` | [SOS.tsx](frontend/src/pages/SOS.tsx) | Citizen | ✅ Ready |
| SOS Emergency (Legacy) | `/sos` | [SOS.tsx](frontend/src/pages/SOS.tsx) | Citizen | ✅ Ready |
| Rescue Dashboard | `/rescue` | [RescueDashboard.tsx](frontend/src/pages/RescueDashboard.tsx) | Rescue/Admin | ✅ Ready |
| Dashboard (Legacy) | `/dashboard` | [Dashboard.tsx](frontend/src/pages/Dashboard.tsx) | Rescue/Admin | ✅ Ready |
| Responder (Legacy) | `/responder` | [ResponderDashboard.tsx](frontend/src/pages/ResponderDashboard.tsx) | Rescue/Admin | ✅ Ready |
| Admin Review | `/admin/sos-review` | [AdminSosReview.tsx](frontend/src/pages/AdminSosReview.tsx) | Admin | ✅ Ready |

---

## 🔌 API Endpoints - All Available

### **Authentication Endpoints**

```
POST /api/auth/register
├─ Request: { name, phone, password, role, department? }
├─ Response: { token, user: { id, name, phone, role, department } }
└─ Status: ✅ Active

POST /api/auth/login
├─ Request: { phone, password }
├─ Response: { token, user: { id, name, phone, role, department } }
└─ Status: ✅ Active

GET /api/auth/me
├─ Auth: Required (JWT)
├─ Response: { user: { id, name, phone, role } }
└─ Status: ✅ Active

POST /api/auth/logout
├─ Auth: Required (JWT)
├─ Response: { message: "Logged out successfully" }
└─ Status: ✅ Active
```

### **Emergency/SOS Endpoints**

```
POST /api/report-emergency
├─ Auth: Required (JWT)
├─ Request: FormData { emergencyType, description, location, severity, photo? }
├─ Response: { incident: { id, type, status, latitude, longitude } }
└─ Status: ✅ Active

GET /api/incidents
├─ Auth: Required (JWT)
├─ Response: [{ id, type, location, priority, severity, status, ... }]
└─ Status: ✅ Active

GET /api/incidents/{id}
├─ Auth: Required (JWT)
├─ Response: { incident: { ... } }
└─ Status: ✅ Active

PATCH /api/incidents/{id}
├─ Auth: Required (JWT)
├─ Request: { status, assignedTo? }
├─ Response: { incident: { ... } }
└─ Status: ✅ Active

GET /api/incidents/my
├─ Auth: Required (JWT)
├─ Response: [{ ... }]  (User's own incidents)
└─ Status: ✅ Active

GET /api/incidents/nearby
├─ Auth: Required (JWT) Query: { latitude, longitude, radius }
├─ Response: [{ ... }]  (Nearby incidents)
└─ Status: ✅ Active
```

### **Responder Endpoints**

```
GET /api/responders
├─ Auth: Required (JWT)
├─ Response: [{ id, name, type, status, distance, eta, efficiency }]
└─ Status: ✅ Active

GET /api/responders/nearby
├─ Auth: Required (JWT)
├─ Query: { latitude, longitude, radius }
├─ Response: [{ ... }]
└─ Status: ✅ Active

POST /api/responders/register
├─ Auth: Required (JWT)
├─ Request: { name, type, department, phone, email }
├─ Response: { responder: { ... } }
└─ Status: ✅ Active

PATCH /api/responders/status
├─ Auth: Required (JWT)
├─ Request: { status }  (ACTIVE, IDLE, BUSY)
├─ Response: { responder: { ... } }
└─ Status: ✅ Active
```

### **Analytics Endpoints**

```
GET /api/analytics
├─ Auth: Required (JWT)
├─ Response: {
│   predictedIncidents: number,
│   highRiskZones: [string],
│   floodRisk: string,
│   avgResponseTime: number,
│   incidents_today: number,
│   active_responders: number
│ }
└─ Status: ✅ Active

GET /api/incidents/analytics
├─ Auth: Required (JWT)
├─ Response: { ... analytics data ... }
└─ Status: ✅ Active
```

### **Dispatch Endpoints**

```
POST /api/dispatch
├─ Auth: Required (JWT)
├─ Request: { incidentId, responderId }
├─ Response: { dispatch: { id, status, eta } }
└─ Status: ✅ Active

GET /api/dispatch/{id}
├─ Auth: Required (JWT)
├─ Response: { dispatch: { ... } }
└─ Status: ✅ Active

PATCH /api/dispatch/{id}
├─ Auth: Required (JWT)
├─ Request: { status }
├─ Response: { dispatch: { ... } }
└─ Status: ✅ Active
```

---

## 🔐 Authentication Flow

```
User Registration/Login
    ↓
Frontend: POST /api/auth/register or /api/auth/login
    ↓
Backend: Validate credentials & Hash password
    ↓
Backend: Generate JWT Token
    ├─ Payload: { sub: user_id, role: user_role, exp: timestamp }
    └─ Secret: JWT_SECRET from environment
    ↓
Response: { token: "eyJhbGc...", user: {...} }
    ↓
Frontend: Store in localStorage
    ├─ localStorage.setItem('auth_token', token)
    └─ localStorage.setItem('auth_user', JSON.stringify(user))
    ↓
Frontend: Include in all API requests
    ├─ headers: { Authorization: "Bearer " + token }
    └─ axios interceptor automatically adds this
    ↓
Backend: Validate token on each request
    ├─ Extract token from Authorization header
    ├─ Verify signature using JWT_SECRET
    ├─ Check expiration
    └─ Return 401 if invalid
    ↓
Frontend: Handle 401 response
    ├─ Clear localStorage
    ├─ Redirect to /auth/login
    └─ Force re-authentication
```

---

## 🌐 Environment Configuration

### **Frontend Environment (.env or .env.local)**

```env
# API Configuration
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000

# Optional: Map & External Services
VITE_MAPBOX_TOKEN=pk_...
VITE_OPENAI_API_KEY=sk_...
VITE_FIREBASE_PROJECT_ID=...
```

**File Location**: `/frontend/.env` or `/frontend/.env.local`

### **Backend Environment (.env)**

```env
# Database Configuration
DATABASE_URL=sqlite:///resqon.db
# OR for PostgreSQL:
# DATABASE_URL=postgresql://user:password@localhost/resqon

# JWT Configuration
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# Server Configuration
DEBUG=True  # Set to False for production
ALLOWED_HOSTS=localhost,127.0.0.1

# External Services (Optional)
GEMINI_API_KEY=...
OPENAI_API_KEY=...
```

**File Location**: `/backend/.env`

---

## 📁 Critical Files Overview

### **Frontend Core Files**

```
frontend/
├── src/
│   ├── App.tsx                          ← Main router
│   ├── main.tsx                         ← Entry point
│   ├── pages/
│   │   ├── Home.tsx                    ← Welcome page
│   │   ├── Register.tsx                ← Registration
│   │   ├── Login.tsx                   ← Login
│   │   ├── SOS.tsx                     ← Citizen emergency
│   │   └── RescueDashboard.tsx         ← Rescue dashboard
│   ├── services/
│   │   ├── apiClient.ts                ← API endpoints
│   │   └── websocket.ts                ← WebSocket
│   ├── context/
│   │   └── authStore.ts                ← Auth state (Zustand)
│   ├── hooks/
│   │   └── index.ts                    ← Custom hooks
│   └── types/
│       ├── auth.ts                     ← Auth types
│       ├── incident.ts                 ← Incident types
│       └── responder.ts                ← Responder types
├── package.json                         ← Dependencies
├── vite.config.js                      ← Vite config
└── tsconfig.json                       ← TypeScript config
```

### **Backend Core Files**

```
backend/
├── app/
│   ├── main.py                         ← FastAPI app
│   ├── database.py                     ← DB connection
│   ├── routers/
│   │   ├── auth.py                    ← Auth routes
│   │   ├── sos.py                     ← SOS routes
│   │   ├── incidents.py               ← Incident routes
│   │   └── ...
│   ├── models/
│   │   ├── user.py                    ← User model
│   │   ├── sos.py                     ← SOS model
│   │   ├── incident.py                ← Incident model
│   │   └── ...
│   ├── auth/
│   │   ├── jwt_utils.py              ← JWT handling
│   │   ├── dependencies.py           ← Auth deps
│   │   └── service.py                ← Auth service
│   └── services/                      ← Business logic
├── requirements.txt                    ← Python deps
├── alembic.ini                        ← DB migrations
└── .env                               ← Environment vars
```

---

## 🚀 Deployment Checklist

### **For Development**

```
✅ Python 3.8+ installed
✅ Node.js 16+ installed
✅ Virtual environment created (.venv)
✅ Backend dependencies installed
✅ Frontend dependencies installed
✅ .env files created (both backend and frontend)
✅ Database initialized
✅ Both servers running on port 8000 (backend) and 5173 (frontend)
```

### **For Production**

```
⚠️ Change JWT_SECRET to strong random string
⚠️ Set DEBUG=False in backend
⚠️ Use PostgreSQL instead of SQLite
⚠️ Set ALLOWED_HOSTS properly
⚠️ Enable HTTPS
⚠️ Set VITE_API_URL to production backend URL
⚠️ Build frontend: npm run build
⚠️ Use production WSGI server (gunicorn)
⚠️ Set up reverse proxy (nginx/Apache)
⚠️ Enable CORS for production domain only
```

---

## 🧪 Testing Endpoints

### **Using cURL**

```bash
# Test if backend is running
curl http://localhost:8000/

# Register new user
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "phone": "+91234567890",
    "password": "TestPass123",
    "role": "citizen"
  }'

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+91234567890",
    "password": "TestPass123"
  }' | jq '.token'

# Get all incidents (with token)
curl -X GET http://localhost:8000/api/incidents \
  -H "Authorization: Bearer <TOKEN>"
```

### **Using Postman**

1. Import collection from documentation
2. Set VITE_API_URL as environment variable
3. Authenticate first (get token)
4. Add token to Authorization header for other requests
5. Test each endpoint individually

---

## 📊 Database Schema

### **Users Table**

```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20),  -- citizen, rescue, admin
    department VARCHAR(100),
    is_verified BOOLEAN DEFAULT False,
    is_approved BOOLEAN DEFAULT False,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

### **SOS/Incidents Table**

```sql
CREATE TABLE sos (
    id INTEGER PRIMARY KEY,
    user_id INTEGER FOREIGN KEY,
    incident_type VARCHAR(100),
    description TEXT,
    location VARCHAR(255),
    lat FLOAT,
    lng FLOAT,
    severity FLOAT,
    priority VARCHAR(20),  -- CRITICAL, HIGH, MEDIUM, LOW
    status VARCHAR(20),    -- PENDING, ASSIGNED, RESOLVED
    assigned_team VARCHAR(100),
    battery_level INTEGER,
    network_status VARCHAR(20),
    photo_url VARCHAR(255),
    risk_score FLOAT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

---

## 🔗 Connection Status

| Component | Status | URL | Port |
|-----------|--------|-----|------|
| Frontend Dev Server | ✅ | http://localhost:5173 | 5173 |
| Backend API | ✅ | http://localhost:8000 | 8000 |
| WebSocket | ✅ | ws://localhost:8000 | 8000 |
| Database | ✅ | resqon.db | - |
| JWT Auth | ✅ | All protected routes | - |
| CORS | ✅ | All origins | - |

---

## 📞 Quick Commands Reference

```bash
# Frontend
cd frontend && npm install          # Install dependencies
npm run dev                          # Start development server
npm run build                        # Build for production
npm run preview                      # Preview production build

# Backend
cd backend && python -m venv .venv   # Create virtual environment
source .venv/bin/activate            # Activate (macOS/Linux)
.venv\Scripts\activate               # Activate (Windows)
pip install -r requirements.txt      # Install dependencies
python -m uvicorn app.main:app --reload  # Start dev server
python -m pytest                     # Run tests

# Database
python create_tables.py              # Initialize database
python seed_rescue_users.py          # Seed test data
```

---

## ⚡ Performance Tips

```
✅ Frontend
  • Use React.memo for components
  • Lazy load routes with React.lazy()
  • Use useMemo for expensive calculations
  • Batch API calls with Promise.all()
  • Enable service workers for offline

✅ Backend
  • Use async routes for I/O operations
  • Implement database connection pooling
  • Cache frequently accessed data (Redis)
  • Use database indexes on search fields
  • Implement pagination for large datasets
  • Use background tasks for heavy processing
```

---

## 🔒 Security Checklist

```
✅ Authentication
  • JWT tokens with expiration
  • Password hashing with bcrypt
  • Secure token storage (localStorage)
  • Auto-logout on token expiration

✅ API Security
  • CORS configured properly
  • HTTPS enforced (in production)
  • Rate limiting on auth endpoints
  • SQL injection prevention (ORM usage)
  • XSS protection (React escaping)

✅ Data Privacy
  • Sensitive data not logged
  • PII not cached unnecessarily
  • Geolocation permission requested
  • Device data handled securely
```

---

## 📈 Monitoring & Logging

```
Frontend Logging:
  • Browser console errors
  • Network tab API calls
  • React DevTools state inspection
  • Local storage verification

Backend Logging:
  • Uvicorn server logs
  • Database query logs
  • Request/response logging
  • Error tracebacks
  • WebSocket connection logs
```

---

## 🆘 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Frontend won't connect to backend | Check VITE_API_URL in .env |
| Login fails with 401 | Verify database has user created |
| No incidents showing | Check if incidents created in database |
| Map not working | Verify Mapbox token in .env |
| WebSocket not connecting | Check backend WebSocket port 8000 |
| CORS error | Clear browser cache, check backend CORS config |
| JWT expired | User needs to re-login |

---

## 📚 Documentation Files

- [SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md) - Complete system overview
- [API_FLOW_GUIDE.md](API_FLOW_GUIDE.md) - Detailed API flow with examples
- [QUICK_REFERENCE.md](QUICK_REFERENCE.md) - Testing guide and checklist
- [README.md](README.md) - Project overview
- [INSTALLATION.md](INSTALLATION.md) - Installation instructions

---

## ✅ Status Summary

| Feature | Status |
|---------|--------|
| Welcome Page | ✅ Ready |
| Registration | ✅ Ready |
| Login | ✅ Ready |
| SOS Emergency Reporting | ✅ Ready |
| Rescue Dashboard | ✅ Ready |
| Real-time Updates | ✅ Ready |
| Geolocation Tracking | ✅ Ready |
| Device Monitoring | ✅ Ready |
| Incident Management | ✅ Ready |
| User Authentication | ✅ Ready |
| API Integration | ✅ Ready |
| Database | ✅ Ready |
| WebSocket | ✅ Ready |

---

**System Status**: ✅ **FULLY OPERATIONAL**  
**Last Updated**: March 13, 2026  
**Version**: 1.0.0  
**All Processes Verified** ✅

---

For detailed information, see the corresponding documentation files.
