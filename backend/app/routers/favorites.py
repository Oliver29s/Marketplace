from fastapi import APIRouter, Depends, HTTPException
from .. import models
from ..database import get_db_connection
from ..routers.products import get_current_user
import mysql.connector

router = APIRouter()

@router.post("/products/{product_id}/favorite")
def toggle_favorite(
    product_id: int, 
    current_user: models.User = Depends(get_current_user), 
    db=Depends(get_db_connection)
):
    cursor = db.cursor()
    try:
        cursor.execute(
            "INSERT INTO favorites (user_id, product_id) VALUES (%s, %s)",
            (current_user["id"], product_id)
        )
        db.commit()
        return {"status": "added"}
    except mysql.connector.Error as err:
        if err.errno == 1062: # Duplicate entry
            cursor.execute(
                "DELETE FROM favorites WHERE user_id = %s AND product_id = %s",
                (current_user["id"], product_id)
            )
            db.commit()
            return {"status": "removed"}
        else:
            raise HTTPException(status_code=500, detail=f"Error: {err}")