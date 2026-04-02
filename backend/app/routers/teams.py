from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from ..models.team import Team
from ..auth.dependencies import get_current_user

router = APIRouter()


def admin_required(user=Depends(get_current_user)):
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user


@router.get("/", response_model=List[dict])
def list_teams(db: Session = Depends(get_db), admin=Depends(admin_required)):
    return db.query(Team).all()


@router.post("/", response_model=dict)
def create_team(data: dict, db: Session = Depends(get_db), admin=Depends(admin_required)):
    team = Team(name=data.get("name"))
    db.add(team)
    db.commit()
    db.refresh(team)
    return team


@router.put("/{team_id}", response_model=dict)
def update_team(team_id: int, data: dict, db: Session = Depends(get_db), admin=Depends(admin_required)):
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    if "name" in data:
        team.name = data["name"]
    if "available" in data:
        team.available = data["available"]
    db.commit()
    return team


@router.post("/assign")
def assign_team(payload: dict, db: Session = Depends(get_db), admin=Depends(admin_required)):
    team_id = payload.get("team_id")
    incident_id = payload.get("incident_id")
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    team.available = False
    team.current_incident = incident_id
    db.commit()
    return {"assigned": True}
