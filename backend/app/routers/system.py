from fastapi import APIRouter
import random

router = APIRouter()


@router.get("/status")
def system_status():
    return {
        "api": "online",
        "database": "connected",
        "latency_ms": random.randint(80, 200),
        "active_responders": random.randint(1, 6),
        "server_load": random.randint(20, 60),
    }
