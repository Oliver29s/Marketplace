from fastapi import APIRouter, Depends
from typing import List
from .. import models
from ..database import get_db_connection
from ..routers.products import get_current_user

router = APIRouter()

@router.get("/notifications", response_model=List[models.Notification])
def get_notifications(current_user: models.User = Depends(get_current_user), db=Depends(get_db_connection)):
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM notifications WHERE user_id = %s ORDER BY created_at DESC", (current_user["id"],))
    notifications = cursor.fetchall()
    return notifications

@router.post("/notifications/{notification_id}/read")
def mark_notification_as_read(notification_id: int, current_user: models.User = Depends(get_current_user), db=Depends(get_db_connection)):
    cursor = db.cursor()
    cursor.execute(
        "UPDATE notifications SET is_read = TRUE WHERE id = %s AND user_id = %s",
        (notification_id, current_user["id"])
    )
    db.commit()
    return {"status": "success"}