from pydantic import BaseModel, Field
from typing import Optional, Literal


class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, example="Ravi Kumar")
    phone: str = Field(..., min_length=10, max_length=15, example="9876543210")
    email: Optional[str] = Field(None, example="ravi@example.com")
    role: Literal["customer", "shopkeeper", "admin"] = "customer"
    password: str = Field(..., min_length=6, example="secret123")
    address: Optional[str] = Field(None, example="Plot 42, Brodipet, Guntur")
    town: Optional[str] = Field("Guntur", example="Guntur")


class UserLogin(BaseModel):
    phone_or_email: Optional[str] = Field(None, example="9876543210")
    email: Optional[str] = Field(None, example="rahul@gmail.com")
    phone: Optional[str] = Field(None, example="9876543210")
    password: str = Field(..., example="secret123")


class UserProfile(BaseModel):
    id: str
    name: str
    phone: str
    email: Optional[str] = None
    role: str
    address: Optional[str] = None
    town: str = "Guntur"
    shop_id: Optional[str] = None
    created_at: str


class UserProfileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2)
    email: Optional[str] = None
    address: Optional[str] = None
    town: Optional[str] = None


class CustomerAddressCreate(BaseModel):
    label: str = Field("Home", max_length=50)
    address: str = Field(..., min_length=5)
    town: str = Field("Guntur", max_length=120)
    pincode: Optional[str] = Field(None, max_length=20)
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_default: bool = False


class CustomerAddressResponse(CustomerAddressCreate):
    id: str
    user_id: str
    created_at: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserProfile
    shop: Optional[dict] = None


class ShopkeeperRegisterIn(BaseModel):
    owner_name: str = Field(..., min_length=2, example="K. Venkatesh Rao")
    shop_name: str = Field(..., min_length=2, example="Sri Lakshmi Super Bazaar")
    phone: str = Field(..., min_length=10, example="9848012345")
    email: Optional[str] = Field(None, example="venkat@srilakshmi.in")
    password: str = Field(..., min_length=6, example="password123")
    shop_address: Optional[str] = Field(None, min_length=3, example="Main Road, Madhapur, Hyderabad")
    address: Optional[str] = Field(None, example="Main Road, Madhapur, Hyderabad")
    city: str = Field("Hyderabad", example="Hyderabad")
    shop_category: Optional[str] = Field(None, example="Kirana & General Provisions")
    category: Optional[str] = Field(None, example="Kirana & General Provisions")


class ForgotPasswordRequest(BaseModel):
    email_or_phone: str = Field(..., example="9848012345")


class ResetPasswordRequest(BaseModel):
    token: str = Field(..., example="RST-ABC123")
    new_password: str = Field(..., min_length=6, example="newsecret123")
