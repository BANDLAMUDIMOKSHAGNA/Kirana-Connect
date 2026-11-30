from dataclasses import dataclass, field
from typing import Optional, List
from datetime import datetime

@dataclass
class Category:
    id: str
    name: str
    name_te: str
    name_hi: str
    icon: str = "🛒"
    description: Optional[str] = None

@dataclass
class Brand:
    id: str
    name: str
    description: Optional[str] = None
    logo_url: Optional[str] = None

@dataclass
class MasterProduct:
    id: str
    name: str
    english_name: str
    category_id: str
    category: str
    subcategory: str
    brand_id: str
    brand: str
    description: str
    image_url: str
    name_te: Optional[str] = None
    name_hi: Optional[str] = None
    search_aliases: List[str] = field(default_factory=list)
    barcode: Optional[str] = None
    status: str = "active" # active, draft, archived
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    updated_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())

@dataclass
class ProductVariant:
    id: str
    master_product_id: str
    variant_name: str
    quantity: float
    unit: str # kg, g, litre, ml, piece, packet, box, can, jar
    package_type: str # Pouch, Bag, Bottle, Box, Tin, etc.
    mrp: float
    default_price: float
    sku: Optional[str] = None
    barcode: Optional[str] = None

@dataclass
class ShopInventory:
    id: str
    shop_id: str
    master_product_id: str
    variant_id: str
    price: float
    mrp: float
    stock_quantity: int
    is_available: bool = True
    discount_percent: float = 0.0
    custom_image_url: Optional[str] = None
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    updated_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())

@dataclass
class CustomProductRequest:
    id: str
    shop_id: str
    product_name: str
    category: str
    subcategory: Optional[str] = None
    brand: Optional[str] = None
    unit: str = "piece"
    suggested_price: float = 0.0
    notes: Optional[str] = None
    status: str = "pending" # pending, approved, rejected
    created_at: str = field(default_factory=lambda: datetime.utcnow().isoformat())
    reviewed_at: Optional[str] = None
