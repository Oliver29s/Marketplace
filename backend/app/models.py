from pydantic import BaseModel
from typing import Optional

class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    location: Optional[str] = None

class User(BaseModel):
    id: int
    username: str
    email: str
    location: Optional[str] = None

    class Config:
        orm_mode = True

class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    location: Optional[str] = None


class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class ProductBase(BaseModel):
    title: str
    description: str
    price: float
    category: Optional[str] = None
    is_service: bool = False

class ProductCreate(ProductBase):
    pass

class Product(ProductBase):
    id: int
    user_id: int
    image_url: Optional[str] = None

    class Config:
        orm_mode = True

class ProductUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None
    is_service: Optional[bool] = None


class ReviewBase(BaseModel):
    rating: int
    comment: Optional[str] = None

class ReviewCreate(ReviewBase):
    pass

class Review(ReviewBase):
    id: int
    product_id: int
    reviewer_id: int
    seller_id: int

    class Config:
        orm_mode = True

class ReviewUpdate(BaseModel):
    rating: Optional[int] = None
    comment: Optional[str] = None


class FavoriteBase(BaseModel):
    product_id: int

class FavoriteCreate(FavoriteBase):
    pass

class Favorite(FavoriteBase):
    id: int
    user_id: int

    class Config:
        orm_mode = True

class Notification(BaseModel):
    id: int
    user_id: int
    content: str
    link_url: Optional[str] = None
    is_read: bool

    class Config:
        orm_mode = True
