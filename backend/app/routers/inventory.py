from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List

from app.database import db
from app.schemas.catalog import (
    ShopInventoryResponse,
    ShopInventorySelection,
    ShopInventoryUpdate
)

router = APIRouter(prefix="/inventory", tags=["Shop Inventory"])

@router.get("/{shop_id}", response_model=List[ShopInventoryResponse])
def get_shop_inventory(
    shop_id: str,
    category: Optional[str] = Query(None, description="Filter by category")
):
    """Retrieve all active inventory items for a specific Kirana store."""
    shop = db.get_shop(shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")
        
    items = db.get_shop_inventory(shop_id=shop_id, category=category)
    return items

@router.post("/{shop_id}/select", response_model=ShopInventoryResponse)
def add_product_to_shop(shop_id: str, payload: ShopInventorySelection):
    """
    Shopkeeper selects a product variant from the Master Catalogue,
    sets their own selling price, stock quantity, and optional discount.
    """
    shop = db.get_shop(shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found")
        
    mp = db.get_master_product(payload.master_product_id)
    if not mp:
        raise HTTPException(status_code=404, detail="Master product not found")
        
    var = db.product_variants.get(payload.variant_id)
    if not var or var.get("master_product_id") != payload.master_product_id:
        raise HTTPException(status_code=400, detail="Invalid variant for the specified master product")
        
    item = db.add_to_shop_inventory(
        shop_id=shop_id,
        master_product_id=payload.master_product_id,
        variant_id=payload.variant_id,
        price=payload.price,
        stock_quantity=payload.stock_quantity,
        is_available=payload.is_available,
        discount_percent=payload.discount_percent,
        custom_image_url=payload.custom_image_url
    )
    
    # Return enriched response
    enriched_list = db.get_shop_inventory(shop_id=shop_id)
    for inv in enriched_list:
        if inv["id"] == item["id"]:
            return inv
    return item

@router.put("/{inventory_id}", response_model=ShopInventoryResponse)
def update_shop_product(inventory_id: str, payload: ShopInventoryUpdate):
    """
    Shopkeeper updates price, stock quantity, availability or discount
    for an item in their store inventory.
    """
    updated = db.update_shop_inventory(inventory_id, payload.dict(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Inventory item not found")
        
    # Return enriched format
    shop_id = updated["shop_id"]
    enriched_list = db.get_shop_inventory(shop_id=shop_id)
    for inv in enriched_list:
        if inv["id"] == inventory_id:
            return inv
    return updated

@router.delete("/{inventory_id}")
def remove_from_shop(inventory_id: str):
    """
    Removes an item from a shop's inventory without altering or deleting the Master Product.
    """
    success = db.delete_from_shop_inventory(inventory_id)
    if not success:
        raise HTTPException(status_code=404, detail="Inventory item not found")
    return {"status": "success", "message": f"Inventory item {inventory_id} removed from shop"}
