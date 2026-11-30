from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class CategoryResponse(BaseModel):
    id: str
    name: str
    name_te: str
    name_hi: str
    icon: str = "🛒"
    description: Optional[str] = None
    product_count: Optional[int] = 0

class BrandResponse(BaseModel):
    id: str
    name: str
    description: Optional[str] = None
    product_count: Optional[int] = 0

class ProductVariantSchema(BaseModel):
    id: str
    master_product_id: str
    variant_name: str
    quantity: float
    unit: str
    package_type: str
    mrp: float
    default_price: float
    sku: Optional[str] = None
    barcode: Optional[str] = None

class MasterProductResponse(BaseModel):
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
    search_aliases: List[str] = []
    status: str
    barcode: Optional[str] = None
    variants: List[ProductVariantSchema] = []
    created_at: str
    updated_at: str

class MasterProductCreate(BaseModel):
    name: str
    category_id: str
    subcategory: str
    brand_id: str
    description: str
    image_url: str
    english_name: Optional[str] = None
    name_te: Optional[str] = None
    name_hi: Optional[str] = None
    search_aliases: List[str] = []
    variants: List[Dict[str, Any]] = []

class MasterProductUpdate(BaseModel):
    name: Optional[str] = None
    category_id: Optional[str] = None
    subcategory: Optional[str] = None
    brand_id: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    name_te: Optional[str] = None
    name_hi: Optional[str] = None
    search_aliases: Optional[List[str]] = None
    status: Optional[str] = None

class ShopInventorySelection(BaseModel):
    master_product_id: str
    variant_id: str
    price: float
    stock_quantity: int
    is_available: bool = True
    discount_percent: float = 0.0
    custom_image_url: Optional[str] = None

class ShopInventoryUpdate(BaseModel):
    price: Optional[float] = None
    stock_quantity: Optional[int] = None
    is_available: Optional[bool] = None
    discount_percent: Optional[float] = None
    custom_image_url: Optional[str] = None

class ShopInventoryResponse(BaseModel):
    id: str
    shop_id: str
    master_product_id: str
    variant_id: str
    product_name: str
    variant_name: str
    category: str
    subcategory: str
    brand: str
    unit: str
    quantity: float
    price: float
    mrp: float
    stock_quantity: int
    is_available: bool
    discount_percent: float
    image_url: str
    name_te: Optional[str] = None
    name_hi: Optional[str] = None
    search_aliases: List[str] = []
    created_at: str
    updated_at: str

class CustomProductRequestCreate(BaseModel):
    shop_id: str
    product_name: str
    category: str
    subcategory: Optional[str] = None
    brand: Optional[str] = None
    unit: str = "piece"
    suggested_price: float = 0.0
    notes: Optional[str] = None

class CustomProductRequestResponse(BaseModel):
    id: str
    shop_id: str
    shop_name: Optional[str] = None
    product_name: str
    category: str
    subcategory: Optional[str] = None
    brand: Optional[str] = None
    unit: str
    suggested_price: float
    notes: Optional[str] = None
    status: str
    created_at: str
    reviewed_at: Optional[str] = None

class BulkImportValidationRow(BaseModel):
    row_number: int
    product_name: str
    category: str
    brand: str
    variant_name: str
    quantity: float
    unit: str
    is_valid: bool
    is_duplicate: bool
    errors: List[str] = []

class BulkImportSummary(BaseModel):
    total_rows: int
    valid_rows: int
    invalid_rows: int
    duplicate_rows: int
    preview: List[BulkImportValidationRow] = []
