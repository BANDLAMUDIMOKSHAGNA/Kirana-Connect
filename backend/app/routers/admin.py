from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from pydantic import BaseModel
from app.database import db

router = APIRouter(prefix="/admin", tags=["Admin"])

class ShopStatusPayload(BaseModel):
    status: str # approved, rejected, suspended, pending

@router.get("/metrics")
def get_admin_metrics():
    orders = db.get_all_orders()
    total_gmv = sum(o["total"] for o in orders if o["status"] != "Cancelled")
    total_orders = len(orders)
    delivered_orders = sum(1 for o in orders if o["status"] == "Delivered")
    approved_shops = sum(1 for s in db.shops.values() if s.get("status") == "approved")
    pending_shops = sum(1 for s in db.shops.values() if s.get("status") == "pending")
    suspended_shops = sum(1 for s in db.shops.values() if s.get("status") == "suspended")
    total_customers = sum(1 for u in db.users.values() if u["role"] == "customer")
    total_products = len(db.products)
    
    return {
        "platform_gmv": round(total_gmv, 2),
        "total_shops": len(db.shops),
        "approved_shops": approved_shops,
        "active_shops": approved_shops,
        "pending_shops": pending_shops,
        "suspended_shops": suspended_shops,
        "total_orders": total_orders,
        "delivered_orders": delivered_orders,
        "total_customers": total_customers,
        "total_products": total_products
    }

@router.get("/shops")
def get_admin_shops(status: Optional[str] = Query(None)):
    shops = db.get_all_shops()
    if status:
        shops = [s for s in shops if s.get("status") == status]
    return shops

@router.post("/shops/{shop_id}/status")
def update_shop_status(shop_id: str, payload: ShopStatusPayload):
    shop = db.update_shop_status(shop_id, payload.status)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found.")
    return {"message": f"Shop '{shop['name']}' status updated to '{payload.status}'.", "shop": shop}

@router.post("/shops/{shop_id}/approve")
def approve_shop(shop_id: str):
    shop = db.update_shop_status(shop_id, "approved")
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found.")
    return {"message": f"Shop '{shop['name']}' approved successfully.", "shop": shop}

@router.get("/users")
def get_admin_users(role: Optional[str] = Query(None)):
    users = list(db.users.values())
    if role:
        users = [u for u in users if u.get("role") == role]
    return [
        {
            "id": u["id"],
            "name": u["name"],
            "phone": u["phone"],
            "email": u.get("email"),
            "role": u.get("role"),
            "town": u.get("town"),
            "shop_id": u.get("shop_id"),
            "created_at": u.get("created_at")
        }
        for u in users
    ]

@router.get("/orders")
def get_admin_orders(status: Optional[str] = Query(None)):
    orders = db.get_all_orders()
    if status:
        orders = [o for o in orders if o.get("status") == status]
    return orders

@router.get("/categories")
def get_categories():
    return db.categories

@router.get("/complaints")
def get_complaints():
    return db.complaints

@router.patch("/complaints/{complaint_id}/resolve")
def resolve_complaint(complaint_id: str):
    for c in db.complaints:
        if c["id"] == complaint_id:
            c["status"] = "Resolved"
            return {"message": f"Complaint {complaint_id} resolved.", "complaint": c}
    raise HTTPException(status_code=404, detail="Complaint not found.")
