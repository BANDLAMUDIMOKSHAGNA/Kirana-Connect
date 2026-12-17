from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.master_product import MasterProduct
from app.models.product_variant import ProductVariant
from app.models.shop_inventory import ShopInventory
from app.models.user import User
from app.schemas.catalog import ShopInventoryResponse, ShopInventorySelection, ShopInventoryUpdate
from app.services.catalog_queries import (
    find_shop_by_any_id,
    get_inventory_item_dict,
    get_shop_inventory_items,
)
from app.services.security import require_shopkeeper_or_admin, verify_shop_ownership

router = APIRouter(prefix="/inventory", tags=["Shop Inventory"])


@router.get("/{shop_id}", response_model=List[ShopInventoryResponse])
def get_shop_inventory(
    shop_id: str,
    category: Optional[str] = Query(None, description="Filter by category"),
    db: Session = Depends(get_db),
):
    """Retrieve all active inventory items for a specific Kirana store."""
    shop = find_shop_by_any_id(db, shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")
    return get_shop_inventory_items(db, shop.id, category=category)


@router.post("/{shop_id}/select", response_model=ShopInventoryResponse)
def add_product_to_shop(
    shop_id: str,
    payload: ShopInventorySelection,
    current_user: User = Depends(require_shopkeeper_or_admin),
    db: Session = Depends(get_db),
):
    """
    Shopkeeper selects a product variant from the Master Catalogue,
    sets their own selling price, stock quantity, and optional discount.
    """
    shop = find_shop_by_any_id(db, shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")
    verify_shop_ownership(current_user, shop.id)

    if payload.price < 0 or payload.stock_quantity < 0 or payload.discount_percent < 0:
        raise HTTPException(status_code=400, detail="Price, stock quantity, and discount cannot be negative.")

    mp = db.query(MasterProduct).filter(MasterProduct.id == payload.master_product_id).first()
    if not mp:
        raise HTTPException(status_code=404, detail="Master product not found")

    var = db.query(ProductVariant).filter(ProductVariant.id == payload.variant_id).first()
    if not var or var.master_product_id != payload.master_product_id:
        raise HTTPException(status_code=400, detail="Invalid variant for the specified master product")

    existing = db.query(ShopInventory).filter(
        ShopInventory.shop_id == shop.id,
        ShopInventory.variant_id == payload.variant_id,
    ).first()

    if existing:
        existing.price = float(payload.price)
        existing.stock_quantity = int(payload.stock_quantity)
        existing.is_available = bool(payload.is_available and payload.stock_quantity > 0)
        existing.discount_percent = float(payload.discount_percent)
        if payload.custom_image_url is not None:
            existing.custom_image_url = payload.custom_image_url
        inv_id = existing.id
    else:
        inv_id = f"inv_{shop.id}_{payload.variant_id}"
        new_inv = ShopInventory(
            id=inv_id,
            shop_id=shop.id,
            master_product_id=payload.master_product_id,
            variant_id=payload.variant_id,
            price=float(payload.price),
            mrp=float(var.mrp),
            stock_quantity=int(payload.stock_quantity),
            is_available=bool(payload.is_available and payload.stock_quantity > 0),
            discount_percent=float(payload.discount_percent),
            custom_image_url=payload.custom_image_url,
        )
        db.add(new_inv)

    db.commit()
    return get_inventory_item_dict(db, inv_id)


@router.put("/{inventory_id}", response_model=ShopInventoryResponse)
def update_shop_product(
    inventory_id: str,
    payload: ShopInventoryUpdate,
    current_user: User = Depends(require_shopkeeper_or_admin),
    db: Session = Depends(get_db),
):
    inv = db.query(ShopInventory).filter(ShopInventory.id == inventory_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory item not found")
    verify_shop_ownership(current_user, inv.shop_id)

    updates = payload.model_dump(exclude_unset=True)
    if "price" in updates and updates["price"] is not None:
        if updates["price"] < 0:
            raise HTTPException(status_code=400, detail="Price cannot be negative.")
        inv.price = float(updates["price"])
    if "stock_quantity" in updates and updates["stock_quantity"] is not None:
        if updates["stock_quantity"] < 0:
            raise HTTPException(status_code=400, detail="Stock quantity cannot be negative.")
        inv.stock_quantity = int(updates["stock_quantity"])
        if inv.stock_quantity <= 0:
            inv.is_available = False
    if "is_available" in updates and updates["is_available"] is not None:
        inv.is_available = bool(updates["is_available"])
    if "discount_percent" in updates and updates["discount_percent"] is not None:
        if updates["discount_percent"] < 0:
            raise HTTPException(status_code=400, detail="Discount cannot be negative.")
        inv.discount_percent = float(updates["discount_percent"])
    if "custom_image_url" in updates:
        inv.custom_image_url = updates["custom_image_url"]

    db.commit()
    return get_inventory_item_dict(db, inv.id)


@router.delete("/{inventory_id}")
def remove_from_shop(
    inventory_id: str,
    current_user: User = Depends(require_shopkeeper_or_admin),
    db: Session = Depends(get_db),
):
    inv = db.query(ShopInventory).filter(ShopInventory.id == inventory_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory item not found")
    verify_shop_ownership(current_user, inv.shop_id)

    db.delete(inv)
    db.commit()
    return {"status": "success", "message": f"Inventory item {inventory_id} removed from shop"}
