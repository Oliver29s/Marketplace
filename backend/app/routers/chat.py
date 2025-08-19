from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from typing import List, Dict
from ..database import get_db_connection
from ..utils.security import decode_access_token
import json

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, WebSocket] = {}

    async def connect(self, user_id: int, websocket: WebSocket):
        self.active_connections[user_id] = websocket

    def disconnect(self, user_id: int):
        if user_id in self.active_connections:
            del self.active_connections[user_id]

    async def send_personal_message(self, message: str, receiver_id: int):
        if receiver_id in self.active_connections:
            await self.active_connections[receiver_id].send_text(message)

    async def broadcast(self, message: str):
        for connection in self.active_connections.values():
            await connection.send_text(message)

manager = ConnectionManager()

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, token: str, db=Depends(get_db_connection)):
    username = decode_access_token(token)
    if not username:
        await websocket.close(code=1008)
        return

    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT id FROM users WHERE username = %s", (username,))
    user = cursor.fetchone()
    if not user:
        await websocket.close(code=1008)
        return

    user_id = user["id"]

    await manager.connect(user_id, websocket)
    try:
        while True:
            data = await websocket.receive_text()
            message_data = json.loads(data)
            content = message_data.get("content")
            receiver_id = message_data.get("receiver_id")

            # Guardar mensaje en la base de datos
            cursor.execute(
                "INSERT INTO messages (sender_id, receiver_id, content) VALUES (%s, %s, %s)",
                (user_id, receiver_id, content)
            )
            db.commit()

            message_to_send = {"sender_id": user_id, "content": content, "receiver_id": receiver_id}

            if receiver_id:
                # Enviar mensaje al receptor
                await manager.send_personal_message(json.dumps(message_to_send), receiver_id)
                # Enviar mensaje también al remitente para confirmación en su propio chat
                await manager.send_personal_message(json.dumps(message_to_send), user_id)
            else:
                # En caso de que no haya receiver_id, puedes decidir si broadcast o manejarlo de otra forma
                # Por ahora, solo enviaremos al remitente si no hay un receptor explícito.
                await manager.send_personal_message(json.dumps(message_to_send), user_id)


    except WebSocketDisconnect:
        manager.disconnect(user_id)
        print(f"Client #{username} left the chat")