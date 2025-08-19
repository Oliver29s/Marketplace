from fastapi import FastAPI
from .routers import auth, products, users, reviews, favorites, notifications, chat
import logging # Import the logging module

# Configure logging
logging.basicConfig(
    level=logging.INFO, # Set the minimum level to capture (INFO, WARNING, ERROR, CRITICAL)
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[
        logging.StreamHandler() # Output logs to console
    ]
)

logger = logging.getLogger(__name__)

app = FastAPI()

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(products.router, prefix="/products", tags=["products"])
app.include_router(users.router, prefix="/users", tags=["users"])
app.include_router(reviews.router, prefix="/reviews", tags=["reviews"])
app.include_router(favorites.router, prefix="/favorites", tags=["favorites"])
app.include_router(notifications.router, prefix="/notifications", tags=["notifications"])
app.include_router(chat.router, prefix="/chat", tags=["chat"])

@app.get("/")
def read_root():
    logger.info("Root endpoint accessed") # Example log usage
    return {"Hello": "World"}
