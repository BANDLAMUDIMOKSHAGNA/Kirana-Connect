from typing import List, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.order import Order
from app.models.shop import Shop
from app.models.shop_inventory import ShopInventory
from app.models.user import User
from app.schemas.shop import ShopCreate, ShopResponse
from app.services.catalog_queries import find_shop_by_any_id, serialize_shop
from app.services.security import require_admin, require_shopkeeper_or_admin, verify_shop_ownership

router = APIRouter(prefix="/shops", tags=["Shops"])


@router.get("", response_model=List[ShopResponse])
def list_shops(
    town: Optional[str] = Query(None, description="Filter shops by town (e.g. Guntur)"),
    db: Session = Depends(get_db),
):
    q = db.query(Shop)
    if town:
        q = q.filter(func.lower(Shop.town) == town.strip().lower())
    shops = q.order_by(Shop.id).all()

    counts = dict(
        db.query(ShopInventory.shop_id, func.count(ShopInventory.id))
        .group_by(ShopInventory.shop_id)
        .all()
    )
    return [serialize_shop(s, product_count=counts.get(s.id, 0)) for s in shops]


@router.get("/{shop_id}", response_model=ShopResponse)
def get_shop(shop_id: str, db: Session = Depends(get_db)):
    shop = find_shop_by_any_id(db, shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found.")
    cnt = db.query(func.count(ShopInventory.id)).filter(ShopInventory.shop_id == shop.id).scalar() or 0
    return serialize_shop(shop, product_count=cnt)


@router.get("/{shop_id}/metrics")
def get_shop_metrics(shop_id: str, db: Session = Depends(get_db)):
    shop = find_shop_by_any_id(db, shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found.")

    invs = db.query(ShopInventory).filter(ShopInventory.shop_id == shop.id).all()
    total_prods = len(invs)
    available_prods = sum(1 for inv in invs if inv.is_available and inv.stock_quantity > 0)
    low_stock_prods = sum(1 for inv in invs if 0 < inv.stock_quantity <= 15)
    out_of_stock_prods = sum(1 for inv in invs if inv.stock_quantity == 0)

    shop_orders = db.query(Order).filter(Order.shop_id == shop.id).all()
    new_orders = sum(1 for o in shop_orders if o.status == "Order Placed")
    pending_orders = sum(
        1 for o in shop_orders if o.status in ("Shop Accepted", "Preparing Order", "Packed / Ready", "Out for Delivery")
    )
    completed_orders = sum(1 for o in shop_orders if o.status == "Delivered")
    total_rev = sum(o.total for o in shop_orders if o.status not in ("Cancelled", "Rejected"))

    return {
        "total_products": total_prods,
        "available_products": available_prods,
        "low_stock_products": low_stock_prods,
        "out_of_stock_products": out_of_stock_prods,
        "total_orders": len(shop_orders),
        "new_orders": new_orders,
        "pending_orders": pending_orders,
        "completed_orders": completed_orders,
        "total_revenue": round(total_rev, 2),
    }


@router.patch("/{shop_id}", response_model=ShopResponse)
def update_shop_details(
    shop_id: str,
    updates: dict,
    current_user: User = Depends(require_shopkeeper_or_admin),
    db: Session = Depends(get_db),
):
    shop = find_shop_by_any_id(db, shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found.")
    verify_shop_ownership(current_user, shop.id)

    allowed_keys = {"name", "owner_name", "phone", "address", "town", "is_open", "image_url", "upi_id", "description"}
    for k, v in updates.items():
        if k in allowed_keys and v is not None:
            setattr(shop, k, v)

    db.commit()
    db.refresh(shop)
    cnt = db.query(func.count(ShopInventory.id)).filter(ShopInventory.shop_id == shop.id).scalar() or 0
    return serialize_shop(shop, product_count=cnt)


@router.post("", response_model=ShopResponse)
def register_shop(
    shop_data: ShopCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    shop_id = f"shop_{db.query(Shop).count() + 1}_{uuid.uuid4().hex[:4]}"
    new_shop = Shop(
        id=shop_id,
        name=shop_data.name,
        owner_name=shop_data.owner_name,
        phone=shop_data.phone,
        address=shop_data.address,
        town=shop_data.town,
        distance_km=shop_data.distance_km,
        is_open=shop_data.is_open,
        rating=shop_data.rating,
        total_reviews=shop_data.total_reviews,
        image_url=shop_data.image_url,
        upi_id=shop_data.upi_id or "",
        status="pending",
        approved=False,
        latitude=shop_data.latitude,
        longitude=shop_data.longitude,
    )
    db.add(new_shop)
    db.commit()
    db.refresh(new_shop)
    return serialize_shop(new_shop, product_count=0)
