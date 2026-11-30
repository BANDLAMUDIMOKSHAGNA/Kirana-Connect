from pydantic import BaseModel, Field
from typing import List, Optional

class CartItemIn(BaseModel):
    product_id: str = Field(..., example="prod_1")
    quantity: int = Field(..., gt=0, example=2)

class CartValidateRequest(BaseModel):
    shop_id: str = Field(..., example="shop_1")
    items: List[CartItemIn]

class CartItemDetail(BaseModel):
    product_id: str
    product_name: str
    unit: str
    price: float
    quantity: int
    item_total: float
    stock_available: int
    is_in_stock: bool

class CartCalculationResponse(BaseModel):
    shop_id: str
    shop_name: str
    items: List[CartItemDetail]
    item_count: int
    subtotal: float
    delivery_fee: float
    platform_fee: float
    discount: float
    total: float
    can_checkout: bool
    warnings: List[str] = Field(default_factory=list)
