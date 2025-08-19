from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from .. import models
from ..database import get_db_connection
from ..utils.security import get_password_hash, verify_password, create_access_token
import mysql.connector

router = APIRouter()

@router.post("/register", response_model=models.User)
def register(user: models.UserCreate, db=Depends(get_db_connection)):
    cursor = db.cursor()
    hashed_password = get_password_hash(user.password)
    try:
        cursor.execute(
            "INSERT INTO users (username, email, password_hash, location) VALUES (%s, %s, %s, %s)",
            (user.username, user.email, hashed_password, user.location)
        )
        db.commit()
        user_id = cursor.lastrowid
        return {"id": user_id, "username": user.username, "email": user.email, "location": user.location}
    except mysql.connector.Error as err:
        raise HTTPException(status_code=400, detail=f"Error: {err}")

@router.post("/login", response_model=models.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db=Depends(get_db_connection)):
    cursor = db.cursor(dictionary=True)
    cursor.execute("SELECT * FROM users WHERE username = %s", (form_data.username,))
    user = cursor.fetchone()

    if not user or not verify_password(form_data.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(data={"sub": user["username"]})
    return {"access_token": access_token, "token_type": "bearer"}