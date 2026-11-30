from dataclasses import dataclass, field
from typing import List, Optional
from datetime import datetime

@dataclass
class OrderItem:
    product_id: str
    product_name: str
    quantity: int
    unit_price: float
    unit: str

@dataclass
class Order:
    id: str
    shop_id: str
    shop_name: str
    customer_name: str
    customer_phone: str
    delivery_address: str
    town: str
    items: List[OrderItem]
    subtotal: float
    delivery_fee: float
    platform_fee: float
    discount: float
    total: float
    payment_method: str = "Cash on Delivery"
    payment_status: str = "Pending"
    status: str = "Order Placed"
    rider_name: Optional[str] = None
    rider_phone: Optional[str] = None
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    updated_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
