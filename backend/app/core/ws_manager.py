from fastapi import WebSocket
from typing import List

active_connections: List[WebSocket] = []

async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
    try:
        while True:
            await websocket.receive_text()
    except:
        active_connections.remove(websocket)

async def broadcast_message(message: dict):
    for connection in active_connections:
        await connection.send_json(message)
