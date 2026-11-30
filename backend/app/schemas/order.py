from pydantic import BaseModel, Field
from typing import List, Optional, Literal

OrderStatusType = Literal[
    "Order Placed",
    "Shop Accepted",
    "Preparing Order",
    "Out for Delivery",
    "Delivered",
    "Cancelled"
]

class OrderItemCreate(BaseModel):
    product_id: str
    product_name: str
    quantity: int = Field(..., gt=0)
    unit_price: float = Field(..., gt=0)
    unit: str

class OrderCreate(BaseModel):
    customer_name: str = Field(..., min_length=2, example="Ravi Kumar")
    customer_phone: str = Field(..., min_length=10, example="9876543210")
    delivery_address: str = Field(..., min_length=5, example="House 12, 4th Line, Arundelpet, Guntur")
    town: str = Field("Guntur", example="Guntur")
    shop_id: str = Field(..., example="shop_1")
    items: List[OrderItemCreate]
    payment_method: Literal["Cash on Delivery", "UPI", "Credit/Debit Card"] = "Cash on Delivery"
    special_instructions: Optional[str] = None

class OrderStatusUpdate(BaseModel):
    status: OrderStatusType
    note: Optional[str] = None

class OrderResponse(BaseModel):
    id: str
    shop_id: str
    shop_name: str
    customer_name: str
    customer_phone: str
    delivery_address: str
    town: str
    items: List[OrderItemCreate]
    subtotal: float
    delivery_fee: float
    platform_fee: float
    discount: float
    total: float
    payment_method: str
    payment_status: str
    status: OrderStatusType
    created_at: str
    updated_at: str
    rider_name: Optional[str] = None
    rider_phone: Optional[str] = None
