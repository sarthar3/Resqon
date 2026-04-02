from fastapi import WebSocket, WebSocketDisconnect, Depends
from backend.app.realtime.connection_manager import manager
from backend.app.auth.dependencies import get_current_user_ws

async def sos_websocket(
    websocket: WebSocket,
    current_user = Depends(get_current_user_ws)
):
    await manager.connect(current_user.id, websocket)

    try:
        while True:
            await websocket.receive_text()  # keep alive
    except WebSocketDisconnect:
        manager.disconnect(current_user.id)
