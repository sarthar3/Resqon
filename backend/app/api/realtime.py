from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from backend.app.services.ws_manager import manager

router = APIRouter(prefix="/ws", tags=["Realtime"])

@router.websocket("/admin")
async def admin_ws(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
