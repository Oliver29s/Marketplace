from fastapi import APIRouter, Depends, HTTPException
from typing import List
from .. import models
from ..database import get_db_connection
from ..routers.products import get_current_user

router = APIRouter()

@router.get("/{user_id}", response_model=models.User)
def get_user_profile(user_id: int, db=Depends(get_db_connection)):
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT id, username, email, location FROM users WHERE id = %s", (user_id,))
    user = cursor.fetchone()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@router.get("/dashboard", response_model=dict)
def get_dashboard(current_user: models.User = Depends(get_current_user), db=Depends(get_db_connection)):
    cursor = db.cursor(dictionary=True)

    # Get user's products
    cursor.execute("SELECT * FROM products WHERE user_id = %s", (current_user["id"],))
    products = cursor.fetchall()

    # Get user's favorites
    cursor.execute("SELECT p.* FROM products p JOIN favorites f ON p.id = f.product_id WHERE f.user_id = %s", (current_user["id"],))
    favorites = cursor.fetchall()

    return {"products": products, "favorites": favorites}

@router.get("/{user_id}/products", response_model=List[models.Product])
def get_user_products(user_id: int, db=Depends(get_db_connection)):
    """
    Retrieve all products listed by a specific user.
    """
    cursor = db.cursor(dictionary=True)
    # First, check if user exists
    cursor.execute("SELECT id FROM users WHERE id = %s", (user_id,))
    user = cursor.fetchone()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    cursor.execute("SELECT * FROM products WHERE user_id = %s", (user_id,))
    products = cursor.fetchall()
    return products


@router.put("/profile", response_model=models.User)
def update_user_profile(
    user_update: models.UserUpdate,
    current_user: models.User = Depends(get_current_user),
    db=Depends(get_db_connection)
):
    """
    Update the current user's profile.
    """
    update_data = user_update.dict(exclude_unset=True)
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    set_clause = ", ".join([f"{key} = %s" for key in update_data.keys()])
    values = list(update_data.values())
    values.append(current_user["id"])

    query = f"UPDATE users SET {set_clause} WHERE id = %s"
    
    cursor = db.cursor()
    cursor.execute(query, tuple(values))
    db.commit()
    
    cursor.execute("SELECT id, username, email, location FROM users WHERE id = %s", (current_user["id"],))
    updated_user = cursor.fetchone()
    
    return updated_user

@router.delete("/me", status_code=204, summary="Delete the current user")
def delete_user(
    current_user: models.User = Depends(get_current_user),
    db=Depends(get_db_connection)
):
    """
    Delete the current user's account.
    """
    cursor = db.cursor()
    # This is a simple delete. In a real app, you might want to handle this
    # as a "soft delete" or cascade deletions.
    cursor.execute("DELETE FROM users WHERE id = %s", (current_user["id"],))
    db.commit()

    return
