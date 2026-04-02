from fastapi import APIRouter
import random

router = APIRouter(prefix="/ml", tags=["ML"])

@router.get("/risk-score")
def risk_score():
    return {
        "risk_level": random.choice(["LOW", "MEDIUM", "HIGH"]),
        "score": random.randint(30, 95)
    }
