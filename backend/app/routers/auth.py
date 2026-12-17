from datetime import datetime, timedelta, timezone
from typing import List
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.shop import Shop
from app.models.user import CustomerAddress, PasswordResetToken, User
from app.schemas.auth import (
    CustomerAddressCreate,
    CustomerAddressResponse,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ShopkeeperRegisterIn,
    TokenResponse,
    UserLogin,
    UserProfile,
    UserProfileUpdate,
    UserRegister,
)
from app.services.catalog_queries import dt_iso, serialize_shop
from app.services.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


def _to_user_profile(user: User) -> UserProfile:
    return UserProfile(
        id=user.id,
        name=user.name,
        phone=user.phone,
        email=user.email,
        role=user.role,
        address=user.address,
        town=user.town or "Guntur",
        shop_id=user.shop_id,
        created_at=dt_iso(user.created_at),
    )


def _normalize_phone(raw: str) -> str:
    digits = "".join(c for c in (raw or "") if c.isdigit())
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    return digits


def _find_user_by_identifier(db: Session, identifier: str) -> User | None:
    raw = (identifier or "").strip()
    if not raw:
        return None
    raw_lower = raw.lower()
    digits = _normalize_phone(raw)

    aliases = {
        "9848011223": "9848012345",
        "9848022334": "9440156789",
        "9848033445": "9988223344",
    }
    resolved_phone = aliases.get(digits, digits)

    conditions = [User.phone == raw]
    if digits:
        conditions.append(User.phone == digits)
    if resolved_phone:
        conditions.append(User.phone == resolved_phone)
    if "@" in raw:
        conditions.append(func.lower(User.email) == raw_lower)

    return db.query(User).filter(or_(*conditions)).first()


@router.post("/register", response_model=TokenResponse)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    if user_data.role == "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator accounts cannot be self-registered publicly.",
        )

    existing_phone = db.query(User).filter(User.phone == user_data.phone.strip()).first()
    if existing_phone:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this phone number already exists.",
        )

    if user_data.email:
        existing_email = db.query(User).filter(func.lower(User.email) == user_data.email.strip().lower()).first()
        if existing_email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User with this email address already exists.",
            )

    user_id = f"user_{uuid.uuid4().hex[:8]}"
    new_user = User(
        id=user_id,
        name=user_data.name.strip(),
        phone=user_data.phone.strip(),
        email=user_data.email.strip().lower() if user_data.email else None,
        role=user_data.role or "customer",
        password_hash=hash_password(user_data.password),
        address=user_data.address,
        town=user_data.town or "Guntur",
        status="Active",
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(new_user)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=_to_user_profile(new_user),
    )


@router.post("/login", response_model=TokenResponse)
def login(creds: UserLogin, db: Session = Depends(get_db)):
    identifier = (creds.phone_or_email or creds.email or creds.phone or "").strip()
    if not identifier:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number or email is required.",
        )

    found_user = _find_user_by_identifier(db, identifier)
    if not found_user or not verify_password(creds.password, found_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid phone/email or password.",
        )

    token = create_access_token(found_user)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=_to_user_profile(found_user),
    )


@router.post("/shopkeeper/register")
def register_shopkeeper(reg_data: ShopkeeperRegisterIn, db: Session = Depends(get_db)):
    phone_clean = reg_data.phone.strip()
    email_clean = reg_data.email.strip().lower() if reg_data.email else None

    if db.query(User).filter(User.phone == phone_clean).first():
        raise HTTPException(
            status_code=400,
            detail="A merchant with this phone number is already registered.",
        )
    if email_clean and db.query(User).filter(func.lower(User.email) == email_clean).first():
        raise HTTPException(
            status_code=400,
            detail="A merchant with this email is already registered.",
        )

    shop_num = db.query(Shop).count() + 1
    shop_id = f"shop_{shop_num}_{uuid.uuid4().hex[:4]}"
    user_id = f"user_{uuid.uuid4().hex[:8]}"
    shop_addr = reg_data.shop_address or reg_data.address or f"{reg_data.city} Main Road"
    shop_cat = reg_data.shop_category or reg_data.category or "Kirana & General Provisions"

    new_shop = Shop(
        id=shop_id,
        name=reg_data.shop_name.strip(),
        owner_name=reg_data.owner_name.strip(),
        phone=phone_clean,
        address=shop_addr,
        town=reg_data.city or "Hyderabad",
        category=shop_cat,
        distance_km=1.0,
        is_open=False,
        rating=5.0,
        total_reviews=0,
        image_url="https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=500&auto=format&fit=crop&q=60",
        upi_id=f"{reg_data.shop_name.lower().replace(' ', '')}@upi",
        status="pending",
        approved=False,
    )
    new_user = User(
        id=user_id,
        name=reg_data.owner_name.strip(),
        phone=phone_clean,
        email=email_clean,
        role="shopkeeper",
        password_hash=hash_password(reg_data.password),
        shop_id=shop_id,
        address=shop_addr,
        town=reg_data.city or "Hyderabad",
        status="Active",
    )

    db.add(new_shop)
    db.flush()
    db.add(new_user)
    db.commit()

    return {
        "success": True,
        "message": "Shop registration submitted successfully. Awaiting platform admin review and approval.",
        "shop_id": new_shop.id,
        "shop_status": new_shop.status,
        "user_id": new_user.id,
    }


@router.post("/shopkeeper/login", response_model=TokenResponse)
def login_shopkeeper(creds: UserLogin, db: Session = Depends(get_db)):
    identifier = (creds.phone_or_email or creds.email or creds.phone or "").strip()
    found_user = _find_user_by_identifier(db, identifier)

    if not found_user or not verify_password(creds.password, found_user.password_hash):
        raise HTTPException(
            status_code=401,
            detail="Invalid merchant email/phone or password. Please verify your credentials.",
        )

    if found_user.role != "shopkeeper":
        raise HTTPException(
            status_code=403,
            detail="Access denied. This account is registered as a Customer. Please sign in through the Customer Login portal at /login.",
        )

    shop = db.query(Shop).filter(Shop.id == found_user.shop_id).first() if found_user.shop_id else None
    if shop and shop.status == "pending":
        raise HTTPException(
            status_code=403,
            detail="Your Kirana store registration is currently PENDING approval by the platform admin. You will receive access once approved.",
        )
    if shop and shop.status in ("rejected", "suspended"):
        raise HTTPException(
            status_code=403,
            detail=f"Your shop status is '{shop.status}'. Please contact platform support at admin@kiranaconnect.in.",
        )

    token = create_access_token(found_user)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=_to_user_profile(found_user),
        shop=serialize_shop(shop) if shop else None,
    )


@router.post("/admin/login", response_model=TokenResponse)
def login_admin(creds: UserLogin, db: Session = Depends(get_db)):
    identifier = (creds.phone_or_email or creds.email or creds.phone or "").strip()
    found_user = _find_user_by_identifier(db, identifier)

    if not found_user or not verify_password(creds.password, found_user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid admin credentials.")

    if found_user.role != "admin":
        raise HTTPException(status_code=403, detail="Unauthorized. Admin privileges required.")

    token = create_access_token(found_user)
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=_to_user_profile(found_user),
    )


@router.post("/forgot-password")
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = _find_user_by_identifier(db, req.email_or_phone)
    if not user:
        raise HTTPException(
            status_code=404,
            detail="No registered account found with that email or phone number.",
        )

    token_str = f"RST-{uuid.uuid4().hex[:10].upper()}"
    entry = PasswordResetToken(
        id=f"prt_{uuid.uuid4().hex[:10]}",
        user_id=user.id,
        token=token_str,
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=30),
        used=False,
    )
    db.add(entry)
    db.commit()

    resp = {
        "success": True,
        "message": "Password reset instructions have been generated.",
    }
    if not settings.is_production:
        resp["message"] = f"Password reset instructions have been generated. (Development token: {token_str})"
        resp["reset_token"] = token_str
    return resp


@router.post("/reset-password")
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    entry = (
        db.query(PasswordResetToken)
        .filter(PasswordResetToken.token == req.token.strip(), PasswordResetToken.used == False)  # noqa: E712
        .first()
    )
    if not entry:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token.")

    exp = entry.expires_at
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)
    if exp < datetime.now(timezone.utc):
        raise HTTPException(status_code=400, detail="Reset token has expired. Please request a new one.")

    user = db.query(User).filter(User.id == entry.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Associated user account no longer exists.")

    user.password_hash = hash_password(req.new_password)
    entry.used = True
    db.commit()

    return {
        "success": True,
        "message": "Password updated successfully. You can now login with your new password.",
    }


@router.get("/customers")
def get_customers(db: Session = Depends(get_db)):
    """Returns non-sensitive customer profiles for storefront demo switching or listing."""
    customers = db.query(User).filter(User.role == "customer").order_by(User.created_at).limit(50).all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "phone": u.phone,
            "email": u.email,
            "role": u.role,
            "address": u.address,
            "town": u.town or "Hyderabad",
            "created_at": dt_iso(u.created_at),
        }
        for u in customers
    ]


@router.get("/me", response_model=UserProfile)
def get_authenticated_profile(current_user: User = Depends(get_current_user)):
    return _to_user_profile(current_user)


@router.put("/me", response_model=UserProfile)
def update_authenticated_profile(
    updates: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if updates.name is not None:
        current_user.name = updates.name.strip()
    if updates.email is not None:
        current_user.email = updates.email.strip().lower()
    if updates.address is not None:
        current_user.address = updates.address
    if updates.town is not None:
        current_user.town = updates.town
    db.commit()
    db.refresh(current_user)
    return _to_user_profile(current_user)


@router.get("/me/{user_id}", response_model=UserProfile)
def get_user_profile(
    user_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.id != user_id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied: You can only view your own profile.")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    return _to_user_profile(user)


@router.get("/addresses", response_model=List[CustomerAddressResponse])
def list_my_addresses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows = db.query(CustomerAddress).filter(CustomerAddress.user_id == current_user.id).all()
    return [
        CustomerAddressResponse(
            id=r.id,
            user_id=r.user_id,
            label=r.label,
            address=r.address,
            town=r.town,
            pincode=r.pincode,
            latitude=r.latitude,
            longitude=r.longitude,
            is_default=r.is_default,
            created_at=dt_iso(r.created_at),
        )
        for r in rows
    ]


@router.post("/addresses", response_model=CustomerAddressResponse)
def add_my_address(
    payload: CustomerAddressCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.is_default:
        db.query(CustomerAddress).filter(CustomerAddress.user_id == current_user.id).update({"is_default": False})
    addr = CustomerAddress(
        id=f"addr_{uuid.uuid4().hex[:8]}",
        user_id=current_user.id,
        label=payload.label,
        address=payload.address,
        town=payload.town,
        pincode=payload.pincode,
        latitude=payload.latitude,
        longitude=payload.longitude,
        is_default=payload.is_default,
    )
    db.add(addr)
    db.commit()
    db.refresh(addr)
    return CustomerAddressResponse(
        id=addr.id,
        user_id=addr.user_id,
        label=addr.label,
        address=addr.address,
        town=addr.town,
        pincode=addr.pincode,
        latitude=addr.latitude,
        longitude=addr.longitude,
        is_default=addr.is_default,
        created_at=dt_iso(addr.created_at),
    )


@router.delete("/addresses/{address_id}")
def delete_my_address(
    address_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    addr = db.query(CustomerAddress).filter(CustomerAddress.id == address_id).first()
    if not addr:
        raise HTTPException(status_code=404, detail="Address not found.")
    if addr.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied.")
    db.delete(addr)
    db.commit()
    return {"success": True, "message": "Address deleted."}
