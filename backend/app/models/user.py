from dataclasses import dataclass, field
from typing import Optional
from datetime import datetime

@dataclass
class User:
    id: str
    name: str
    phone: str
    password_hash: str
    role: str = "customer" # customer, shopkeeper, admin
    email: Optional[str] = None
    address: Optional[str] = None
    town: str = "Guntur"
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
