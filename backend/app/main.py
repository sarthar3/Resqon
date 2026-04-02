from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

from .database import Base, engine, get_db
from .routers import auth, sos
from .websocket_manager import manager
from sqlalchemy.orm import Session

app = FastAPI(
    title="RESQON Emergency Response API",
    version="1.0"
)

# ==========================
# DATABASE
# ==========================

@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)


# ==========================
# CORS
# ==========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# ==========================
# ROOT
# ==========================

@app.get("/")
def root():
    return {
        "system": "RESQON",
        "status": "running"
    }

# ==========================
# ROUTERS
# ==========================

app.include_router(auth.router, prefix="/api")
app.include_router(sos.router, prefix="/api")

# ==========================
# INCIDENTS API (Custom mapped endpoint)
# ==========================

from .models.sos import SOS
from typing import List

@app.get("/api/incidents")
def list_all_incidents(db: Session = Depends(get_db)):
    """Get all incidents (maps to SOS records)"""
    sos_records = db.query(SOS).all()
    return [
        {
            "id": f"INC{s.id:04d}",
            "type": "Emergency",
            "location": f"{s.lat:.5f}, {s.lng:.5f}" if s.lat is not None and s.lng is not None else "Unknown Location",
            "priority": s.priority or "MEDIUM",
            "severity": s.risk or 0.5,
            "assignedTo": "Unassigned",
            "status": (s.status or "pending").upper(),
            "time": s.created_at.strftime("%I:%M %p") if s.created_at else "N/A",
            "latitude": s.lat,
            "longitude": s.lng,
            "description": "Emergency SOS request",
            "emergencyType": "other",
            "createdAt": s.created_at.isoformat() if s.created_at else None,
        }
        for s in sos_records
    ]

@app.get("/api/incidents/my")
def get_user_incidents(db: Session = Depends(get_db)):
    """Get current user's incidents"""
    sos_records = db.query(SOS).all()
    return [
        {
            "id": f"INC{s.id:04d}",
            "type": "Emergency",
            "location": f"{s.lat:.5f}, {s.lng:.5f}" if s.lat is not None and s.lng is not None else "Unknown Location",
            "priority": s.priority or "MEDIUM",
            "severity": s.risk or 0.5,
            "assignedTo": "Unassigned",
            "status": (s.status or "pending").upper(),
            "time": s.created_at.strftime("%I:%M %p") if s.created_at else "N/A",
            "latitude": s.lat,
            "longitude": s.lng,
            "description": "Emergency SOS request",
            "emergencyType": "other",
            "createdAt": s.created_at.isoformat() if s.created_at else None,
        }
        for s in sos_records
    ]

@app.post("/api/report-emergency")
async def report_emergency(payload: dict, db: Session = Depends(get_db)):
    """Create emergency SOS report"""
    try:
        # Reuse the SOS create logic
        lat = payload.get("location", {}).get("latitude", 11.01) if isinstance(payload.get("location"), dict) else 11.01
        lng = payload.get("location", {}).get("longitude", 76.95) if isinstance(payload.get("location"), dict) else 76.95
        battery = payload.get("batteryLevel", 75)
        
        from .ai.risk_model import predict_risk, calculate_priority
        
        risk_score = predict_risk(lat, lng, battery)
        priority = calculate_priority(risk_score)
        
        sos = SOS(
            incident_type=payload.get("emergencyType", "General Emergency"),
            description=payload.get("description", ""),
            lat=lat,
            lng=lng,
            risk_score=risk_score,
            priority=priority,
            status="PENDING",
            location=payload.get("location", "Unknown")
        )
        
        db.add(sos)
        db.commit()
        db.refresh(sos)
        
        return {
            "id": f"INC{sos.id:04d}",
            "type": sos.incident_type,
            "location": sos.location,
            "priority": priority,
            "severity": risk_score,
            "status": "PENDING",
            "message": "Emergency reported successfully"
        }
    except Exception as e:
        print(f"Error creating emergency: {e}")
        raise

# ==========================
# LLM CHATBOT API (GEMINI)
# ==========================

@app.post("/api/llm/chat")
async def llm_chat(payload: dict, db: Session = Depends(get_db)):
    """AI chatbot powered by Google Gemini for emergency response assistance"""
    try:
        # Lazy load Gemini API to avoid import errors if not installed
        try:
            import google.generativeai as genai
        except ImportError:
            return {
                "response": get_fallback_response(payload.get("message", "")),
                "model": "fallback",
                "warning": "Gemini API library not installed. Install with: pip install google-generativeai"
            }
        
        message = payload.get("message", "")
        context = payload.get("context", "emergency_response")
        
        if not message.strip():
            return {
                "response": "Please provide a message or question. I'm here to help with emergency response guidance!",
                "context": context,
                "timestamp": datetime.now().isoformat()
            }
        
        # Get API key from environment
        GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
        
        # Use Gemini API if key is configured
        if GEMINI_API_KEY:
            try:
                genai.configure(api_key=GEMINI_API_KEY)
                
                # Create system context for emergency response
                system_prompt = """You are an expert AI emergency response assistant for RescueAI. 
Your role is to help rescue coordinators, administrators, and emergency personnel with:
- Incident analysis and severity assessment
- Resource allocation optimization
- Risk prediction and hazard evaluation
- Response protocol recommendations
- Best practices for emergency situations

Be concise, actionable, and professional. Focus on practical guidance that can be implemented immediately.
Keep responses brief but informative."""

                model = genai.GenerativeModel('gemini-pro')
                
                # Build conversation context
                full_message = f"Context: {context}\n\nUser: {message}"
                
                response = model.generate_content(
                    f"{system_prompt}\n\n{full_message}",
                    generation_config=genai.types.GenerationConfig(
                        max_output_tokens=500,
                        temperature=0.7,
                    )
                )
                
                ai_response = response.text if response.text else "I couldn't generate a response. Please try again."
                
                return {
                    "response": ai_response,
                    "context": context,
                    "model": "Gemini Pro",
                    "timestamp": datetime.now().isoformat()
                }
            except Exception as e:
                print(f"Gemini API error: {e}")
                # Fallback to simple responses
                return {
                    "response": get_fallback_response(message),
                    "context": context,
                    "model": "fallback",
                    "timestamp": datetime.now().isoformat()
                }
        else:
            # Fallback when no API key
            return {
                "response": get_fallback_response(message),
                "context": context,
                "model": "fallback",
                "timestamp": datetime.now().isoformat(),
                "warning": "Gemini API not configured. Set GEMINI_API_KEY environment variable for full AI capabilities."
            }
            
    except Exception as e:
        print(f"Error in LLM chat: {e}")
        return {
            "response": "I apologize, I'm having trouble processing your request. Please try again.",
            "error": str(e)
        }

def get_fallback_response(message: str) -> str:
    """Fallback responses when Gemini API is not available"""
    lower_msg = message.lower()
    
    responses = {
        "accident": "For vehicle accidents: 1) Ensure scene safety 2) Call emergency services 3) Don't move injured persons 4) Document scene/injuries 5) Provide first aid if trained.",
        "fire": "For fire incidents: 1) Alert everyone to evacuate 2) Call emergency services immediately 3) Use fire extinguisher only if safe 4) Close doors behind you 5) Meet at designated assembly point.",
        "medical": "For medical emergencies: 1) Call emergency services 2) Check for responsiveness 3) Perform CPR if trained and needed 4) Place in recovery position 5) Monitor vitals until help arrives.",
        "risk": "Risk assessment considers: location hazards, incident type, weather conditions, resource availability, population density. Would you like analysis of a specific situation?",
        "response": "Effective emergency response requires: rapid assessment, resource coordination, clear communication, personnel safety, and continuous monitoring. What specific scenario needs guidance?",
        "protocol": "Standard emergency protocols: 1) Situational awareness 2) Resource allocation 3) Scene safety 4) Victim triage 5) Documentation 6) Debrief and improvement.",
        "triage": "Triage priority: RED (life-threatening/immediate), YELLOW (urgent), GREEN (minor), BLACK (deceased/expectant).",
        "help": "I can assist with:\n• Incident analysis\n• Risk assessment\n• Protocol guidance\n• Resource coordination\n• Triage recommendations\n\nWhat do you need help with?",
    }
    
    for key, resp in responses.items():
        if key in lower_msg:
            return resp
    
    return f"Regarding '{message}': I'm here to help with emergency response coordination. Ask about specific incident types, risk assessment, protocols, or resource management."

# ==========================
# WEBSOCKET
# ==========================

@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await manager.connect(ws)

    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(ws)