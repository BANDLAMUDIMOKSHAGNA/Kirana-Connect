from dataclasses import dataclass, field
from typing import Optional
from datetime import datetime

@dataclass
class Shop:
    id: str
    name: str
    owner_name: str
    phone: str
    address: str
    town: str = "Guntur"
    distance_km: float = 1.0
    is_open: bool = True
    rating: float = 4.5
    total_reviews: int = 0
    image_url: str = ""
    upi_id: str = ""
    status: str = "approved" # approved, pending, rejected
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
