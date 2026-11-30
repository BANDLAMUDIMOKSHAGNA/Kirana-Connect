from dataclasses import dataclass, field
from typing import Optional, List
from datetime import datetime

@dataclass
class Product:
    id: str
    shop_id: str
    name: str
    category: str
    price: float
    unit: str
    stock_quantity: int
    name_te: Optional[str] = None
    name_hi: Optional[str] = None
    image_url: str = "/images/products/rice.jpg"
    is_available: bool = True
    tags: List[str] = field(default_factory=list)
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
