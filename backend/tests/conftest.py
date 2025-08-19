# backend/tests/conftest.py
import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch
import mysql.connector
from mysql.connector import errorcode

# Importa tu aplicación FastAPI
from app.main import app
from app.database import get_db_connection
from app.utils.security import create_access_token, get_password_hash

# Mock de la conexión a la base de datos para pruebas unitarias
@pytest.fixture(name="mock_db_connection")
def mock_db_connection_fixture():
    with patch('mysql.connector.connect') as mock_connect:
        mock_db = mock_connect.return_value
        mock_cursor = mock_db.cursor.return_value
        yield mock_db, mock_cursor

# Fixture para un cliente de prueba de FastAPI
@pytest.fixture(name="client")
def client_fixture(mock_db_connection):
    mock_db, mock_cursor = mock_db_connection

    # Sobrescribir la dependencia de la base de datos para usar el mock
    app.dependency_overrides[get_db_connection] = lambda: mock_db

    with TestClient(app) as c:
        yield c

    # Limpiar las sobrescrituras después de la prueba
    app.dependency_overrides = {}

# Fixture para un usuario de prueba
@pytest.fixture(name="test_user")
def test_user_fixture():
    username = "testuser"
    password = "testpassword"
    email = "test@example.com"
    hashed_password = get_password_hash(password)
    user_id = 1 # ID simulado para el usuario de prueba
    return {"id": user_id, "username": username, "email": email, "password": password, "password_hash": hashed_password}

# Fixture para un token de acceso para el usuario de prueba
@pytest.fixture(name="test_token")
def test_token_fixture(test_user):
    return create_access_token(data={"sub": test_user["username"]}) 