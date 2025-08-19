from fastapi.testclient import TestClient
from app.main import app
from app.database import get_db_connection
import pytest
from unittest.mock import MagicMock

client = TestClient(app)

# Mock de la conexión a la base de datos
@pytest.fixture
def mock_db_connection():
    mock_cursor = MagicMock()
    mock_db = MagicMock()
    mock_db.cursor.return_value = mock_cursor
    app.dependency_overrides[get_db_connection] = lambda: mock_db
    yield mock_db
    app.dependency_overrides = {}

# Mock de get_current_user para pruebas de endpoints protegidos
@pytest.fixture
def mock_current_user():
    from app.routers.products import get_current_user
    app.dependency_overrides[get_current_user] = lambda: {"id": 1, "username": "testuser"}
    yield
    app.dependency_overrides = {}

def test_get_products(mock_db_connection):
    mock_db_connection.cursor.return_value.fetchall.return_value = [
        {"id": 1, "user_id": 1, "title": "Product 1", "description": "Desc 1", "price": 10.0, "category": "Cat 1", "image_url": "url1", "is_service": False, "location": "Loc 1"},
        {"id": 2, "user_id": 1, "title": "Product 2", "description": "Desc 2", "price": 20.0, "category": "Cat 2", "image_url": "url2", "is_service": True, "location": "Loc 2"},
    ]
    response = client.get("/products/")
    assert response.status_code == 200
    assert len(response.json()) == 2

def test_get_products_with_search_term(mock_db_connection):
    mock_db_connection.cursor.return_value.fetchall.return_value = [
        {"id": 1, "user_id": 1, "title": "Product 1", "description": "Desc 1", "price": 10.0, "category": "Cat 1", "image_url": "url1", "is_service": False, "location": "Loc 1"},
    ]
    response = client.get("/products/?search_term=Product 1")
    assert response.status_code == 200
    assert len(response.json()) == 1

def test_get_products_with_price_filter(mock_db_connection):
    mock_db_connection.cursor.return_value.fetchall.return_value = [
        {"id": 2, "user_id": 1, "title": "Product 2", "description": "Desc 2", "price": 20.0, "category": "Cat 2", "image_url": "url2", "is_service": True, "location": "Loc 2"},
    ]
    response = client.get("/products/?min_price=15")
    assert response.status_code == 200
    assert len(response.json()) == 1

def test_create_product(mock_db_connection, mock_current_user):
    mock_db_connection.cursor.return_value.lastrowid = 1
    # Mockear la subida de imagen
    import app.utils.file_uploader
    app.utils.file_uploader.upload_image = MagicMock(return_value="http://example.com/image.jpg")

    response = client.post(
        "/products/",
        headers={
            "Authorization": "Bearer fake-token"
        },
        data={
            "title": "New Product",
            "description": "New Description",
            "price": 99.99,
            "category": "Electronics",
            "is_service": False
        },
        files={
            "file": ("test.jpg", b"fake_image_content", "image/jpeg")
        }
    )
    assert response.status_code == 200
    assert response.json()["title"] == "New Product"