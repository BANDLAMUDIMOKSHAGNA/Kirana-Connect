from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.category import Category
from app.models.master_product import MasterProduct
from app.models.order import Complaint, Order
from app.models.shop import Shop
from app.models.shop_inventory import ShopInventory
from app.models.user import User
from app.services.catalog_queries import (
    dt_iso,
    find_shop_by_any_id,
    serialize_order,
    serialize_shop,
)
from app.services.security import require_admin

router = APIRouter(prefix="/admin", tags=["Admin"])


class ShopStatusPayload(BaseModel):
    status: str  # approved, rejected, suspended, pending


class ComplaintResolvePayload(BaseModel):
    resolution: Optional[str] = None


@router.get("/metrics")
def get_admin_metrics(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    orders = db.query(Order).all()
    total_gmv = sum(o.total for o in orders if o.status not in ("Cancelled", "Rejected"))
    total_orders = len(orders)
    delivered_orders = sum(1 for o in orders if o.status == "Delivered")

    shops = db.query(Shop).all()
    approved_shops = sum(1 for s in shops if s.status == "approved")
    pending_shops = sum(1 for s in shops if s.status == "pending")
    suspended_shops = sum(1 for s in shops if s.status == "suspended")
    total_customers = db.query(func.count(User.id)).filter(User.role == "customer").scalar() or 0
    total_products = db.query(func.count(MasterProduct.id)).filter(MasterProduct.status == "active").scalar() or 0

    return {
        "platform_gmv": round(total_gmv, 2),
        "total_shops": len(shops),
        "approved_shops": approved_shops,
        "active_shops": approved_shops,
        "pending_shops": pending_shops,
        "suspended_shops": suspended_shops,
        "total_orders": total_orders,
        "delivered_orders": delivered_orders,
        "total_customers": total_customers,
        "total_products": total_products,
    }


@router.get("/shops")
def get_admin_shops(
    status: Optional[str] = Query(None),
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = db.query(Shop)
    if status:
        q = q.filter(Shop.status == status)
    shops = q.order_by(Shop.id).all()
    counts = dict(
        db.query(ShopInventory.shop_id, func.count(ShopInventory.id))
        .group_by(ShopInventory.shop_id)
        .all()
    )
    return [serialize_shop(s, product_count=counts.get(s.id, 0)) for s in shops]


def _set_shop_status(db: Session, shop_id: str, new_status: str) -> dict:
    shop = find_shop_by_any_id(db, shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found.")
    shop.status = new_status
    shop.approved = new_status == "approved"
    if new_status == "approved":
        shop.is_open = True
    db.commit()
    db.refresh(shop)
    cnt = db.query(func.count(ShopInventory.id)).filter(ShopInventory.shop_id == shop.id).scalar() or 0
    return {"message": f"Shop '{shop.name}' status updated to '{new_status}'.", "shop": serialize_shop(shop, product_count=cnt)}


@router.post("/shops/{shop_id}/status")
@router.patch("/shops/{shop_id}/status")
def update_shop_status(
    shop_id: str,
    payload: ShopStatusPayload,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return _set_shop_status(db, shop_id, payload.status)


@router.post("/shops/{shop_id}/approve")
def approve_shop(
    shop_id: str,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    res = _set_shop_status(db, shop_id, "approved")
    return {"message": f"Shop '{res['shop']['name']}' approved successfully.", "shop": res["shop"]}


@router.get("/users")
def get_admin_users(
    role: Optional[str] = Query(None),
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = db.query(User)
    if role:
        q = q.filter(User.role == role)
    users = q.order_by(User.created_at.desc()).all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "phone": u.phone,
            "email": u.email,
            "role": u.role,
            "address": u.address,
            "town": u.town,
            "shop_id": u.shop_id,
            "status": u.status,
            "created_at": dt_iso(u.created_at),
        }
        for u in users
    ]


@router.get("/orders")
def get_admin_orders(
    status: Optional[str] = Query(None),
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    q = db.query(Order).options(joinedload(Order.items))
    if status:
        q = q.filter(Order.status == status)
    orders = q.order_by(Order.created_at.desc()).all()
    return [serialize_order(o) for o in orders]


@router.get("/categories")
def get_categories(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    cats = db.query(Category).order_by(Category.id).all()
    return [
        {
            "id": c.id,
            "name": c.name,
            "name_te": c.name_te,
            "name_hi": c.name_hi,
            "icon": c.icon,
            "color": c.color,
            "description": c.description,
        }
        for c in cats
    ]


@router.get("/complaints")
def get_complaints(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    rows = db.query(Complaint).order_by(Complaint.created_at.desc()).all()
    return [
        {
            "id": c.id,
            "order_id": c.order_id,
            "customer_name": c.customer_name,
            "customer_phone": c.customer_phone,
            "shop_name": c.shop_name,
            "issue": c.issue,
            "status": c.status,
            "resolution": c.resolution,
            "created_at": dt_iso(c.created_at),
        }
        for c in rows
    ]


@router.post("/complaints/{complaint_id}/resolve")
@router.patch("/complaints/{complaint_id}/resolve")
def resolve_complaint(
    complaint_id: str,
    payload: Optional[ComplaintResolvePayload] = None,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    c = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found.")
    c.status = "Resolved"
    if payload and payload.resolution:
        c.resolution = payload.resolution
    db.commit()
    db.refresh(c)
    return {
        "message": f"Complaint {complaint_id} resolved.",
        "complaint": {
            "id": c.id,
            "order_id": c.order_id,
            "customer_name": c.customer_name,
            "customer_phone": c.customer_phone,
            "shop_name": c.shop_name,
            "issue": c.issue,
            "status": c.status,
            "resolution": c.resolution,
            "created_at": dt_iso(c.created_at),
        },
    }
