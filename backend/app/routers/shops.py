from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from app.schemas.shop import ShopResponse, ShopCreate
from app.database import db

router = APIRouter(prefix="/shops", tags=["Shops"])

@router.get("", response_model=List[ShopResponse])
def list_shops(town: Optional[str] = Query(None, description="Filter shops by town (e.g. Guntur)")):
    shops = db.get_all_shops(town=town)
    return shops

@router.get("/{shop_id}", response_model=ShopResponse)
def get_shop(shop_id: str):
    shop = db.get_shop(shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found.")
    return shop

@router.get("/{shop_id}/metrics")
def get_shop_metrics(shop_id: str):
    shop = db.get_shop(shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found.")
    return db.get_shopkeeper_metrics(shop_id)

@router.patch("/{shop_id}", response_model=ShopResponse)
def update_shop_details(shop_id: str, updates: dict):
    shop = db.get_shop(shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found.")
    allowed_keys = ["name", "owner_name", "phone", "address", "town", "is_open", "image_url", "upi_id"]
    for k, v in updates.items():
        if k in allowed_keys and v is not None:
            shop[k] = v
    return shop

@router.post("", response_model=ShopResponse)
def register_shop(shop_data: ShopCreate):
    shop_id = f"shop_{len(db.shops) + 1}"
    new_shop = shop_data.model_dump()
    new_shop["id"] = shop_id
    new_shop["product_count"] = 0
    new_shop["status"] = "pending" # pending admin approval
    db.shops[shop_id] = new_shop
    return new_shop
