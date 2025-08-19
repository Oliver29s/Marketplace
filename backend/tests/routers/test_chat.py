# backend/tests/routers/test_chat.py
import pytest
from fastapi.testclient import TestClient
import json

def test_websocket_connection(client: TestClient, test_token, mock_db_connection):
    mock_db, mock_cursor = mock_db_connection

    # Simular que el usuario existe en la base de datos
    mock_cursor.fetchone.return_value = {"id": 1, "username": "testuser"}

    with client.websocket_connect(f"/chat/ws?token={test_token}") as websocket:
        assert websocket.receive_text() == ""

def test_send_and_receive_personal_message(client: TestClient, test_token, mock_db_connection):
    mock_db, mock_cursor = mock_db_connection

    # Simular que el usuario existe en la base de datos
    mock_cursor.fetchone.return_value = {"id": 1, "username": "testuser"}

    # Simular que el receptor existe en la base de datos (para el mock de send_personal_message)
    mock_cursor.execute.side_effect = [None, None] # Para el select user y el insert message

    with client.websocket_connect(f"/chat/ws?token={test_token}") as websocket:
        # Unir al segundo cliente para simular un receptor
        with client.websocket_connect(f"/chat/ws?token={test_token}") as receiver_websocket:
            # Asumiendo que tenemos un segundo usuario con id 2 para el receptor
            receiver_websocket_url = f"ws://localhost:8000/chat/ws?token={test_token}"
            receiver_id_for_test = 2 # Placeholder: en un escenario real, obtendrías este ID de alguna parte
            
            message_content = "Hello, receiver!"
            message_to_send = {
                "content": message_content,
                "receiver_id": receiver_id_for_test
            }

            websocket.send_json(message_to_send)

            # Verificar que el remitente reciba su propio mensaje de confirmación
            received_by_sender = json.loads(websocket.receive_text())
            assert received_by_sender["content"] == message_content
            assert received_by_sender["sender_id"] == 1 # Nuestro usuario de prueba
            assert received_by_sender["receiver_id"] == receiver_id_for_test

            # Verificar que el mensaje se haya intentado guardar en la base de datos
            mock_cursor.execute.assert_any_call(
                "INSERT INTO messages (sender_id, receiver_id, content) VALUES (%s, %s, %s)",
                (1, receiver_id_for_test, message_content)
            )
            mock_db.commit.assert_called_once() 