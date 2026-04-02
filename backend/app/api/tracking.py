from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter()

# store latest location per incident (in-memory for now)
live_locations = {}


@router.websocket("/ws/track/{incident_id}")
async def track_incident(websocket: WebSocket, incident_id: int):
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_json()
            live_locations[incident_id] = data
    except WebSocketDisconnect:
        print(f"Tracking stopped for incident {incident_id}")
