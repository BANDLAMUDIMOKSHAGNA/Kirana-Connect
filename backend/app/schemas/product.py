from pydantic import BaseModel, Field
from typing import Optional, List

class ProductBase(BaseModel):
    name: str = Field(..., example="Sona Masoori Rice")
    name_te: Optional[str] = Field(None, example="సోనా మసూరి బియ్యం")
    name_hi: Optional[str] = Field(None, example="सोना मसूरी चावल")
    category: str = Field(..., example="Rice & Grains")
    price: float = Field(..., gt=0, example=58.0)
    unit: str = Field(..., example="kg")
    image_url: str = Field("/images/products/rice.jpg", example="/images/products/rice.jpg")
    stock_quantity: int = Field(..., ge=0, example=250)
    is_available: bool = Field(True, example=True)
    tags: List[str] = Field(default_factory=list, example=["rice", "grains", "sona masoori"])

class ProductCreate(ProductBase):
    shop_id: str = Field(..., example="shop_1")

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    price: Optional[float] = None
    stock_quantity: Optional[int] = None
    is_available: Optional[bool] = None
    category: Optional[str] = None

class ProductResponse(ProductBase):
    id: str
    shop_id: str
    created_at: Optional[str] = None
