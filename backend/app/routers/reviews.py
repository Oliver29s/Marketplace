from fastapi import APIRouter, Depends, HTTPException
from typing import List
from .. import models
from ..database import get_db_connection
from ..routers.products import get_current_user

router = APIRouter()

@router.post("/products/{product_id}/reviews", response_model=models.Review)
def create_review(
    product_id: int, 
    review: models.ReviewCreate, 
    current_user: models.User = Depends(get_current_user), 
    db=Depends(get_db_connection)
):
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT user_id FROM products WHERE id = %s", (product_id,))
    product = cursor.fetchone()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    seller_id = product["user_id"]

    cursor.execute(
        "INSERT INTO reviews (product_id, reviewer_id, seller_id, rating, comment) VALUES (%s, %s, %s, %s, %s)",
        (product_id, current_user["id"], seller_id, review.rating, review.comment)
    )
    db.commit()
    review_id = cursor.lastrowid
    return {**review.dict(), "id": review_id, "product_id": product_id, "reviewer_id": current_user["id"], "seller_id": seller_id}

@router.get("/users/{user_id}/reviews", response_model=List[models.Review])
def get_user_reviews(user_id: int, db=Depends(get_db_connection)):
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM reviews WHERE seller_id = %s", (user_id,))
    reviews = cursor.fetchall()
    return reviews

@router.get("/products/{product_id}/reviews", response_model=List[models.Review])
def get_product_reviews(product_id: int, db=Depends(get_db_connection)):
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM reviews WHERE product_id = %s", (product_id,))
    reviews = cursor.fetchall()
    return reviews

@router.put("/reviews/{review_id}", response_model=models.Review)
def update_review(
    review_id: int,
    review_update: models.ReviewUpdate,
    current_user: models.User = Depends(get_current_user),
    db=Depends(get_db_connection)
):
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT reviewer_id FROM reviews WHERE id = %s", (review_id,))
    review = cursor.fetchone()

    if not review:
        raise HTTPException(status_code=404, detail="Review not found")

    if review["reviewer_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized to update this review")

    update_data = review_update.dict(exclude_unset=True)
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")

    set_clause = ", ".join([f"{key} = %s" for key in update_data.keys()])
    values = list(update_data.values())
    values.append(review_id)

    query = f"UPDATE reviews SET {set_clause} WHERE id = %s"
    cursor.execute(query, tuple(values))
    db.commit()

    cursor.execute("SELECT * FROM reviews WHERE id = %s", (review_id,))
    updated_review = cursor.fetchone()

    return updated_review

@router.delete("/reviews/{review_id}", status_code=204)
def delete_review(
    review_id: int,
    current_user: models.User = Depends(get_current_user),
    db=Depends(get_db_connection)
):
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT reviewer_id FROM reviews WHERE id = %s", (review_id,))
    review = cursor.fetchone()

    if not review:
        raise HTTPException(status_code=404, detail="Review not found")

    if review["reviewer_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not authorized to delete this review")

    cursor.execute("DELETE FROM reviews WHERE id = %s", (review_id,))
    db.commit()

    return
