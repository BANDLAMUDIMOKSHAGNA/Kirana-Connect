from pydantic import BaseModel, Field
from typing import Optional, List

class ShopBase(BaseModel):
    name: str = Field(..., example="Sri Lakshmi Kirana Store")
    owner_name: str = Field(..., example="K. Venkata Rao")
    phone: str = Field(..., example="9848012345")
    address: str = Field(..., example="Main Road, Brodipet, Guntur")
    town: str = Field("Guntur", example="Guntur")
    distance_km: float = Field(1.2, example=1.2)
    is_open: bool = Field(True, example=True)
    rating: float = Field(4.8, example=4.8)
    total_reviews: int = Field(142, example=142)
    image_url: str = Field(..., example="/images/shop1.jpg")
    upi_id: Optional[str] = Field("srilakshmi@okhdfcbank", example="srilakshmi@okhdfcbank")
    status: str = Field("approved", example="approved") # approved, pending, rejected
    latitude: Optional[float] = Field(None, example=16.3052)
    longitude: Optional[float] = Field(None, example=80.4412)

class ShopCreate(ShopBase):
    pass

class ShopResponse(ShopBase):
    id: str
    product_count: Optional[int] = 0
    created_at: Optional[str] = None
