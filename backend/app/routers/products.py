from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from typing import List, Optional
from .. import models
from ..database import get_db_connection
from ..utils.file_uploader import upload_image
from ..utils.security import decode_access_token
from fastapi.security import OAuth2PasswordBearer

router = APIRouter()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def get_current_user(token: str = Depends(oauth2_scheme), db=Depends(get_db_connection)):
    username = decode_access_token(token)
    if username is None:
        raise HTTPException(status_code=401, detail="Invalid token")
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM users WHERE username = %s", (username,))
    user = cursor.fetchone()
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

@router.post("/", response_model=models.Product, summary="Create a new product or service")
def create_product(
    title: str = Form(..., description="Title of the product or service"),
    description: str = Form(..., description="Detailed description of the product or service"),
    price: float = Form(..., description="Price of the product or service"),
    category: Optional[str] = Form(None, description="Category of the product (e.g., 'Electronics', 'Home', 'Service')"),
    is_service: bool = Form(False, description="Set to true if this is a service instead of a physical product"),
    file: UploadFile = File(..., description="Image file for the product"),
    current_user: models.User = Depends(get_current_user),
    db=Depends(get_db_connection)
):
    """Create a new product or service listing.

    - **title**: The title of the product or service.
    - **description**: A detailed description.
    - **price**: The price of the item.
    - **category**: Optional category for the item.
    - **is_service**: Boolean indicating if the item is a service.
    - **file**: An image file for the product/service.
    - Requires authentication.
    """
    image_url = upload_image(file.file)
    if not image_url:
        raise HTTPException(status_code=500, detail="Image upload failed")

    cursor = db.cursor()
    cursor.execute(
        "INSERT INTO products (user_id, title, description, price, category, image_url, is_service) VALUES (%s, %s, %s, %s, %s, %s, %s)",
        (current_user["id"], title, description, price, category, image_url, is_service)
    )
    db.commit()
    product_id = cursor.lastrowid
    return {"id": product_id, "user_id": current_user["id"], "title": title, "description": description, "price": price, "category": category, "image_url": image_url, "is_service": is_service}

@router.get("/", response_model=List[models.Product], summary="Retrieve a list of products or services")
def get_products(
    search_term: Optional[str] = None, description="Search term for product title or description",
    min_price: Optional[float] = None, description="Minimum price for filtering products",
    max_price: Optional[float] = None, description="Maximum price for filtering products",
    location: Optional[str] = None, description="Location to filter products by (from user's location)",
    sort_by: Optional[str] = None, description="Sort order (e.g., 'date_desc', 'price_asc', 'price_desc')",
    db=Depends(get_db_connection)
):
    """Retrieve a list of products or services, with optional filters and sorting.

    - **search_term**: Filter by title or description.
    - **min_price**: Filter by minimum price.
    - **max_price**: Filter by maximum price.
    - **location**: Filter by user's location.
    - **sort_by**: Sort the results.
    """
    query = "SELECT p.*, u.location FROM products p JOIN users u ON p.user_id = u.id WHERE 1=1"
    params = []

    if search_term:
        query += " AND (p.title LIKE %s OR p.description LIKE %s)"
        params.extend([f"%{search_term}%", f"%{search_term}%"])
    if min_price is not None:
        query += " AND p.price >= %s"
        params.append(min_price)
    if max_price is not None:
        query += " AND p.price <= %s"
        params.append(max_price)
    if location:
        query += " AND u.location LIKE %s"
        params.append(f"%{location}%")

    if sort_by == "date_desc":
        query += " ORDER BY p.created_at DESC"
    elif sort_by == "price_asc":
        query += " ORDER BY p.price ASC"
    elif sort_by == "price_desc":
        query += " ORDER BY p.price DESC"

    cursor = db.cursor(dictionary=True)
    cursor.execute(query, tuple(params))
    products = cursor.fetchall()
    return products

@router.get("/{product_id}", response_model=models.Product, summary="Retrieve a single product or service by ID")
def get_product(product_id: int, db=Depends(get_db_connection)):
    """Retrieve details for a specific product or service by its ID.

    - **product_id**: The ID of the product to retrieve.
    """
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM products WHERE id = %s", (product_id,))
    product = cursor.fetchone()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.put("/{product_id}", response_model=models.Product, summary="Update a product or service")
def update_product(
    product_id: int,
    product_update: models.ProductUpdate,
    current_user: models.User = Depends(get_current_user),
    db=Depends(get_db_connection)
):
    """Update a product or service.

    - **product_id**: The ID of the product to update.
    - **product_update**: The fields to update.
    - Requires authentication.
    """
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT user_id FROM products WHERE id = %s", (product_id,))
    product = cursor.fetchone()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if product["user_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized to update this product")

    update_data = product_update.dict(exclude_unset=True)
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    set_clause = ", ".join([f"{key} = %s" for key in update_data.keys()])
    values = list(update_data.values())
    values.append(product_id)

    query = f"UPDATE products SET {set_clause} WHERE id = %s"
    cursor.execute(query, tuple(values))
    db.commit()

    cursor.execute("SELECT * FROM products WHERE id = %s", (product_id,))
    updated_product = cursor.fetchone()

    return updated_product

@router.delete("/{product_id}", status_code=204, summary="Delete a product or service")
def delete_product(
    product_id: int,
    current_user: models.User = Depends(get_current_user),
    db=Depends(get_db_connection)
):
    """Delete a product or service.

    - **product_id**: The ID of the product to delete.
    - Requires authentication.
    """
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT user_id FROM products WHERE id = %s", (product_id,))
    product = cursor.fetchone()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if product["user_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized to delete this product")

    cursor.execute("DELETE FROM products WHERE id = %s", (product_id,))
    db.commit()

    return
