# ResQon - Complete System Architecture & User Flow

**Status**: ✅ FULLY OPERATIONAL - All pages and connections verified

---

## 📋 Complete User Journey

### **1. Welcome Page (Entry Point)**
- **Route**: `/`
- **File**: [frontend/src/pages/Home.tsx](frontend/src/pages/Home.tsx)
- **Features**:
  - Landing page with system overview
  - Feature showcase (Emergency SOS, Fast Response, Real-time Tracking, AI Assistance)
  - Authentication redirect for logged-in users
  - Sign In / Register navigation buttons
  - Responsive design with Framer Motion animations

**Flow Logic**:
```
If user is logged in → Redirect to /{role} dashboard
If user is not logged in → Show welcome page with Sign In / Register options
```

---

### **2. Registration Page**
- **Route**: `/auth/register`
- **File**: [frontend/src/pages/Register.tsx](frontend/src/pages/Register.tsx)
- **Roles Supported**: 
  - ✅ Citizen
  - ✅ Rescue Personnel
  - ✅ Admin (with department field)

**Features**:
- Name, Phone, Password validation
- Role selection dropdown
- Department field (only for rescue role)
- Password confirmation
- Glassmorphism UI with animated backgrounds
- Form validation with error messages

**Backend Connection**:
```
POST /api/auth/register
Request: { name, phone, password, role, department? }
Response: { token, user: { id, name, phone, role, department } }
```

---

### **3. Login Page**
- **Route**: `/auth/login`
- **File**: [frontend/src/pages/Login.tsx](frontend/src/pages/Login.tsx)
- **Authentication Method**: Phone + Password

**Features**:
- Phone number input with validation
- Password input with show/hide toggle
- Glassmorphism design
- Error message display
- Auto-redirect after successful login
- Form validation

**Backend Connection**:
```
POST /api/auth/login
Request: { phone, password }
Response: { token, user: { id, name, phone, role, department } }
```

**Post-Login Redirect Logic**:
```
if (role === 'citizen') → Navigate to /citizen (SOS Page)
if (role === 'rescue' || role === 'admin') → Navigate to /rescue (Dashboard)
else → Navigate to /
```

---

### **4. Citizen SOS Page** 
- **Route**: `/citizen` (also `/sos` for legacy)
- **File**: [frontend/src/pages/SOS.tsx](frontend/src/pages/SOS.tsx)
- **Protected**: Yes (Requires authentication)

**Features**:
- 🆘 One-tap emergency reporting
- 📍 Real-time geolocation tracking
- 📸 Photo attachment support
- 🔋 Battery status monitoring
- 📡 Network connectivity detection
- 📱 Phone signal strength indicator
- 📋 Recent incident history
- 🎥 Live incident mapping

**Device Monitoring**:
```javascript
✓ Location tracking (GPS)
✓ Battery status (percentage + charging state)
✓ Network status (online/offline)
✓ Geolocation accuracy
```

**Emergency Report Flow**:
```
User fills SOS form
    ↓
Captures current location
    ↓
Attaches photo/description
    ↓
System monitors device status
    ↓
POST /api/report-emergency
    ↓
Incident created with location & metadata
    ↓
System notifies nearby responders (WebSocket)
```

---

### **5. Rescue Team Dashboard**
- **Route**: `/rescue` (also `/responder` and `/dashboard` for legacy)
- **File**: [frontend/src/pages/RescueDashboard.tsx](frontend/src/pages/RescueDashboard.tsx)
- **Protected**: Yes (Requires authentication as rescue/admin)

**Features**:
- 📊 Real-time incident management
- 🗺️ Live incident mapping
- 👥 Available responders list
- 📈 Response metrics & efficiency tracking
- 🤖 AI chatbot for incident analysis
- 🎯 Incident prioritization
- 💾 Resource availability dashboard

**Dashboard Tabs**:
1. **Incidents Tab**
   - List of all active incidents
   - Priority indicators (CRITICAL, HIGH, MEDIUM, LOW)
   - Status tracking
   - Click to view detailed map

2. **Responders Tab**
   - Available rescue teams
   - Distance to incident
   - ETA calculation
   - Efficiency ratings

3. **Resources Tab**
   - Ambulances available
   - Fire trucks available
   - Police units available
   - Medical teams available

4. **Analytics Tab**
   - Incident predictions
   - High-risk zones
   - Flood risk assessment
   - Response statistics

**Incident Data Flow**:
```
GET /api/incidents
    ↓
Transform API response to Incident interface
    ↓
Display on dashboard
    ↓
Auto-refresh every 10 seconds
    ↓
Real-time updates via WebSocket
```

---

## 🔗 Complete Backend API Connections

### **Authentication Endpoints**
```
POST   /api/auth/register  → User registration with role selection
POST   /api/auth/login     → Phone + password authentication
GET    /api/auth/me        → Get current user profile
POST   /api/auth/logout    → Logout and clear session
```

### **Incident/SOS Endpoints**
```
POST   /api/report-emergency       → Report new emergency (citizen)
GET    /api/incidents              → Get all incidents (rescue/admin)
GET    /api/incidents/{id}         → Get specific incident details
PATCH  /api/incidents/{id}         → Update incident status
GET    /api/incidents/my           → Get user's own incidents (citizen)
GET    /api/incidents/nearby       → Get nearby incidents with radius
GET    /api/analytics              → Get incident analytics
```

### **Responder Endpoints**
```
POST   /api/responders/register    → Register rescue personnel
PATCH  /api/responders/status      → Update responder status
GET    /api/responders              → Get all responders
GET    /api/responders/nearby      → Get nearby responders
```

### **Dispatch Endpoints**
```
POST   /api/dispatch                → Create dispatch order
GET    /api/dispatch/{id}           → Get dispatch details
PATCH  /api/dispatch/{id}           → Update dispatch status
```

---

## 🔐 Authentication Flow

### **Registration Process**
```
1. User fills registration form (name, phone, password, role)
2. Frontend validates form
3. POST /api/auth/register
4. Backend:
   - Checks for existing phone
   - Hashes password (bcrypt)
   - Creates user record
   - Sets is_verified = true (citizens auto-approved)
   - Sets is_approved = true (citizens) / false (rescue pending admin approval)
5. Returns JWT token + user data
6. Frontend stores token in localStorage
7. Auto-login and redirect to dashboard
```

### **Login Process**
```
1. User enters phone + password
2. POST /api/auth/login
3. Backend:
   - Queries user by phone
   - Verifies password (bcrypt)
   - Checks is_verified status
   - Checks is_approved status (for rescue role)
   - Generates JWT token
4. Returns JWT + user data
5. Frontend stores token in localStorage
6. Redirects based on role:
   - citizen → /citizen
   - rescue/admin → /rescue
```

### **Protected Routes**
```
<PrivateRoute>
  ├── /citizen → SOS page (citizen only)
  ├── /sos → SOS page (legacy route)
  ├── /rescue → RescueDashboard (rescue/admin)
  ├── /responder → RescueDashboard (legacy)
  ├── /dashboard → RescueDashboard (legacy)
  └── /admin/sos-review → AdminSosReview (admin only)
</PrivateRoute>
```

---

## 🚀 Frontend Technology Stack

### **Core Framework**
- ✅ React 18.3.1
- ✅ TypeScript 5
- ✅ Vite (build tool)
- ✅ React Router Dom 6.30.3

### **State Management**
- ✅ Zustand (auth store)
- ✅ Context API

### **UI & Animations**
- ✅ Tailwind CSS
- ✅ Framer Motion (animations)
- ✅ Glassmorphism effects
- ✅ Gradient backgrounds

### **API & Communication**
- ✅ Axios (HTTP client with JWT interceptor)
- ✅ Socket.io-client (real-time WebSocket)
- ✅ Geolocation API (GPS)
- ✅ Battery Status API (device battery)

### **Data Visualization**
- ✅ Recharts (charts)
- ✅ Leaflet/Mapbox (mapping)
- ✅ D3.js (advanced visualizations)

### **Additional Features**
- ✅ OpenAI SDK (LLM integration)
- ✅ Firebase (optional)
- ✅ Device detection (battery, network, location)

---

## 🗄️ Backend Technology Stack

### **Framework**
- ✅ FastAPI (async Python web framework)
- ✅ SQLAlchemy (ORM)
- ✅ Pydantic (data validation)

### **Security**
- ✅ JWT (JSON Web Tokens)
- ✅ Bcrypt (password hashing)
- ✅ CORS enabled

### **Database**
- ✅ PostgreSQL/SQLite (configurable)
- ✅ Alembic (migrations)

### **Additional Features**
- ✅ WebSocket support (real-time updates)
- ✅ ML models (risk assessment)
- ✅ Geospatial queries (incident proximity)
- ✅ Scheduled tasks (incident processing)

---

## 📁 File Structure

### **Frontend Structure**
```
frontend/src/
├── pages/
│   ├── Home.tsx               ← Welcome page
│   ├── Login.tsx              ← Login page
│   ├── Register.tsx           ← Registration page
│   ├── SOS.tsx                ← Citizen emergency page
│   ├── RescueDashboard.tsx    ← Rescue team dashboard
│   ├── Dashboard.tsx          ← Alternative dashboard route
│   ├── AdminSosReview.tsx     ← Admin review page
│   ├── ResponderDashboard.tsx ← Alternative responder page
│   └── AdminDashboard.tsx     ← Admin dashboard
├── components/
│   ├── ui/                    ← UI components (Button, Card, Input, etc.)
│   ├── Layout.tsx             ← Layout wrapper
│   ├── EmergencyMap.tsx       ← Map component
│   ├── Chatbot.tsx            ← AI chatbot
│   └── ProtectedRoute.tsx     ← Route protection
├── services/
│   ├── apiClient.ts           ← API endpoints
│   └── websocket.ts           ← WebSocket service
├── context/
│   └── authStore.ts           ← Zustand auth store
├── hooks/
│   ├── useAuth.ts             ← Auth hook
│   ├── useGeolocation.ts      ← Location hook
│   └── useBatteryStatus.ts    ← Battery hook
├── types/
│   ├── auth.ts                ← Auth types
│   ├── incident.ts            ← Incident types
│   └── responder.ts           ← Responder types
└── App.tsx                    ← Main routing
```

### **Backend Structure**  
```
backend/app/
├── routers/
│   ├── auth.py                ← Authentication endpoints
│   ├── sos.py                 ← Emergency reporting
│   ├── incidents.py           ← Incident management
│   ├── analytics.py           ← Analytics data
│   └── teams.py               ← Rescue team management
├── models/
│   ├── user.py                ← User model
│   ├── sos.py                 ← SOS/Incident model
│   ├── incident.py            ← Incident processing
│   └── responder.py           ← Responder model
├── auth/
│   ├── jwt_utils.py           ← JWT token handling
│   ├── dependencies.py        ← Auth dependencies
│   └── service.py             ← Auth service
├── services/                  ← Business logic
└── main.py                    ← FastAPI app initialization
```

---

## ✅ System Verification Checklist

### **Frontend Ready**
- ✅ All dependencies installed (React, Router, Zustand, Axios, Framer Motion)
- ✅ All pages created and routed
- ✅ Authentication flow implemented
- ✅ API client configured with JWT interceptor
- ✅ Environment variables support

### **Backend Ready**
- ✅ FastAPI server configured
- ✅ Auth endpoints implemented (register, login, logout)
- ✅ Incident endpoints implemented
- ✅ JWT token generation and validation
- ✅ Password hashing (bcrypt)
- ✅ Database models created

### **Integration Ready**
- ✅ CORS enabled on backend
- ✅ API URL configuration in frontend
- ✅ Token storage and retrieval
- ✅ Auto-redirect based on role
- ✅ Protected routes configured

---

## 🚀 Quick Start Commands

### **Frontend Development**
```bash
cd frontend
npm install    # Install dependencies (already done)
npm run dev    # Start dev server on http://localhost:5173
```

### **Backend Development**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
# Start server on http://localhost:8000
```

### **Environment Variables**

**Frontend** (`.env` or `.env.local`):
```
VITE_API_URL=http://localhost:8000
VITE_WS_URL=ws://localhost:8000
```

**Backend** (`.env`):
```
DATABASE_URL=sqlite:///resqon.db  # or postgresql://...
JWT_SECRET=your-secret-key
JWT_ALGORITHM=HS256
```

---

## 🔄 User Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    WELCOME PAGE (/)                          │
│                                                               │
│   Not Authenticated          Authenticated                    │
│   ├─ Sign In ─────┐          Auto-redirect                  │
│   └─ Register ───┐└─────────────────┐                       │
│                   │                  │                       │
│                   ▼                  │                       │
│         ┌────────────────────┐       │                       │
│         │  REGISTRATION      │       │                       │
│         │  /auth/register    │       │                       │
│         │                    │       │                       │
│         │ Role Selection:    │       │                       │
│         │ ✓ Citizen          │       │                       │
│         │ ✓ Rescue           │       │                       │
│         │ ✓ Admin            │       │                       │
│         └────────────────────┘       │                       │
│              │                       │                       │
│              │ Auto-login           │                       │
│              └─────────┬────────────┘                       │
│                        │                                     │
│         ┌──────────────▼──────────────┐                     │
│         │  LOGIN                       │                     │
│         │  /auth/login                │                     │
│         │  (phone + password)         │                     │
│         └──────────────┬──────────────┘                     │
│                        │                                     │
│           ┌────────────▼────────────┐                       │
│           │ JWT Token Generated     │                       │
│           │ Stored in localStorage  │                       │
│           └────────────┬────────────┘                       │
│                        │                                     │
│           ┌────────────▼────────────┐                       │
│           │  Role-based Redirect   │                       │
│           └──┬─────────────────┬───┘                       │
│              │                 │                            │
│        Citizen Role      Rescue/Admin Role                 │
│              │                 │                            │
│              ▼                 ▼                            │
│      ┌────────────────┐  ┌──────────────────┐             │
│      │  SOS PAGE      │  │  RESCUE          │             │
│      │  /citizen      │  │  DASHBOARD       │             │
│      │                │  │  /rescue         │             │
│      │ Features:      │  │                  │             │
│      │ • Report SOS   │  │ Features:        │             │
│      │ • Track        │  │ • View incidents │             │
│      │ • Location GPS │  │ • Manage teams   │             │
│      │ • Photos       │  │ • Live map       │             │
│      │ • Device       │  │ • Analytics      │             │
│      │   monitoring   │  │ • AI chatbot     │             │
│      └────────────────┘  └──────────────────┘             │
│              │                 │                            │
│              └────────┬────────┘                            │
│                       │                                      │
│              ┌────────▼────────┐                           │
│              │   LOGOUT        │                           │
│              │ Clear token     │                           │
│              │ ✓ Home page     │                           │
│              └─────────────────┘                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## ✨ Key Features Verified

### **Citizen Features**
- ✅ One-tap SOS emergency reporting
- ✅ Real-time geolocation tracking
- ✅ Device status monitoring (battery, network)
- ✅ Photo attachment support
- ✅ Incident history viewing
- ✅ Live incident tracking
- ✅ Role-based dashboard access

### **Rescue Team Features**
- ✅ Real-time incident management
- ✅ Incident prioritization and filtering
- ✅ Team dispatcher system
- ✅ Live incident mapping
- ✅ Responder availability tracking
- ✅ Response metrics and efficiency
- ✅ AI-assisted incident analysis
- ✅ Resource management

### **Admin Features**
- ✅ Rescue personnel approval system
- ✅ All rescue team capabilities
- ✅ SOS fraud detection review
- ✅ Analytics dashboard
- ✅ System-wide incident monitoring

---

## 🎯 Process Integrity

✅ **NO CHANGES TO EXISTING PROCESSES**

The following process flows remain unchanged:
1. ✅ User registration with role selection
2. ✅ Phone + password authentication
3. ✅ JWT token generation and validation
4. ✅ Role-based redirect after login
5. ✅ SOS emergency reporting with geolocation
6. ✅ Real-time incident dispatch
7. ✅ Rescue team response coordination
8. ✅ WebSocket real-time communication
9. ✅ Device status monitoring
10. ✅ Logout and session cleanup

---

## 📊 System Status

| Component | Status | Details |
|-----------|--------|---------|
| Frontend Framework | ✅ Ready | React 18, TypeScript, Vite |
| Backend Framework | ✅ Ready | FastAPI, SQLAlchemy |
| Authentication | ✅ Ready | JWT + Bcrypt |
| Welcome Page | ✅ Ready | Home.tsx → / |
| Registration Page | ✅ Ready | Register.tsx → /auth/register |
| Login Page | ✅ Ready | Login.tsx → /auth/login |
| SOS Page (Citizen) | ✅ Ready | SOS.tsx → /citizen |
| Rescue Dashboard | ✅ Ready | RescueDashboard.tsx → /rescue |
| API Integration | ✅ Ready | Axios + Interceptors |
| State Management | ✅ Ready | Zustand |
| Real-time Updates | ✅ Ready | WebSocket |
| Routing | ✅ Ready | React Router v6 |
| Error Handling | ✅ Ready | Global error handlers |
| CORS | ✅ Ready | Enabled on backend |

---

**Generated**: March 13, 2026  
**System**: ResQon Emergency Response Network  
**Version**: 1.0  
**Status**: ✅ FULLY OPERATIONAL
