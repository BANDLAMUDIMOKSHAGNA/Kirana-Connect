"""
Shared SQLAlchemy query & serialization helpers for Shops, Master Products, Variants,
Shop Inventory, Orders, and Users. Keeps routers thin and eliminates duplicated mapping logic.
"""
from typing import Any, Dict, List, Optional
from sqlalchemy.orm import Session, joinedload

from app.database.connection import normalize_shop_id
from app.models.shop import Shop
from app.models.category import Category
from app.models.brand import Brand
from app.models.master_product import MasterProduct
from app.models.product_variant import ProductVariant
from app.models.shop_inventory import ShopInventory
from app.models.order import Order


def dt_iso(dt) -> str:
    if dt is None:
        return ""
    if isinstance(dt, str):
        return dt
    return dt.isoformat()


def serialize_shop(shop: Shop, product_count: Optional[int] = None) -> Dict[str, Any]:
    return {
        "id": shop.id,
        "name": shop.name,
        "owner_name": shop.owner_name,
        "phone": shop.phone,
        "address": shop.address,
        "town": shop.town,
        "category": shop.category,
        "distance_km": shop.distance_km,
        "is_open": shop.is_open,
        "rating": shop.rating,
        "total_reviews": shop.total_reviews,
        "image_url": shop.image_url,
        "upi_id": shop.upi_id,
        "status": shop.status,
        "approved": shop.approved,
        "latitude": shop.latitude,
        "longitude": shop.longitude,
        "product_count": product_count if product_count is not None else 0,
        "created_at": dt_iso(shop.created_at),
    }


def serialize_variant(v: ProductVariant) -> Dict[str, Any]:
    return {
        "id": v.id,
        "master_product_id": v.master_product_id,
        "variant_name": v.variant_name,
        "quantity": v.quantity,
        "unit": v.unit,
        "package_type": v.package_type,
        "mrp": v.mrp,
        "default_price": v.default_price,
        "sku": v.sku,
        "barcode": v.barcode,
    }


def serialize_master_product(mp: MasterProduct, include_variants: bool = True) -> Dict[str, Any]:
    cat_name = mp.category_rel.name if mp.category_rel else "Groceries"
    brand_name = mp.brand_rel.name if mp.brand_rel else "Local / Unbranded"
    data = {
        "id": mp.id,
        "name": mp.name,
        "english_name": mp.english_name,
        "category_id": mp.category_id,
        "category": cat_name,
        "subcategory": mp.subcategory or "General",
        "brand_id": mp.brand_id or "brand_local",
        "brand": brand_name,
        "description": mp.description or "",
        "image_url": mp.image_url,
        "name_te": mp.name_te,
        "name_hi": mp.name_hi,
        "search_aliases": list(mp.search_aliases or []),
        "barcode": mp.barcode,
        "status": mp.status,
        "created_at": dt_iso(mp.created_at),
        "updated_at": dt_iso(mp.updated_at),
    }
    if include_variants:
        data["variants"] = [serialize_variant(v) for v in (mp.variants or [])]
    return data


def serialize_inventory_item(inv: ShopInventory) -> Dict[str, Any]:
    mp = inv.master_product
    var = inv.variant
    cat_name = mp.category_rel.name if (mp and mp.category_rel) else "Groceries"
    brand_name = mp.brand_rel.name if (mp and mp.brand_rel) else "Local"
    unit = var.unit if var else "piece"
    qty = var.quantity if var else 1.0
    vname = var.variant_name if var else f"{qty} {unit}"

    return {
        "id": inv.id,
        "shop_id": inv.shop_id,
        "master_product_id": inv.master_product_id,
        "variant_id": inv.variant_id,
        "product_name": mp.name if mp else "Product",
        "name": mp.name if mp else "Product",
        "english_name": mp.english_name if mp else "Product",
        "name_te": mp.name_te if mp else None,
        "name_hi": mp.name_hi if mp else None,
        "category_id": mp.category_id if mp else None,
        "category": cat_name,
        "subcategory": (mp.subcategory or "") if mp else "",
        "brand": brand_name,
        "variant_name": vname,
        "unit": unit,
        "quantity": qty,
        "package_type": var.package_type if var else "Pouch",
        "price": inv.price,
        "mrp": inv.mrp,
        "stock_quantity": inv.stock_quantity,
        "is_available": bool(inv.is_available and inv.stock_quantity > 0),
        "discount_percent": inv.discount_percent,
        "image_url": inv.custom_image_url or (mp.image_url if mp else ""),
        "search_aliases": list(mp.search_aliases or []) if mp else [],
        "tags": list(mp.search_aliases or []) if mp else [],
        "created_at": dt_iso(inv.created_at),
        "updated_at": dt_iso(inv.updated_at),
    }


def serialize_order(order: Order) -> Dict[str, Any]:
    return {
        "id": order.id,
        "shop_id": order.shop_id,
        "shop_name": order.shop_name,
        "customer_id": order.customer_id,
        "customer_name": order.customer_name,
        "customer_phone": order.customer_phone,
        "delivery_address": order.delivery_address,
        "town": order.town,
        "items": [
            {
                "product_id": it.product_id or it.master_product_id or "",
                "product_name": it.product_name,
                "quantity": it.quantity,
                "unit_price": it.unit_price,
                "unit": it.unit,
                "subtotal": it.subtotal,
            }
            for it in (order.items or [])
        ],
        "subtotal": order.subtotal,
        "delivery_fee": order.delivery_fee,
        "platform_fee": order.platform_fee,
        "discount": order.discount,
        "total": order.total,
        "payment_method": order.payment_method,
        "payment_status": order.payment_status,
        "status": order.status,
        "created_at": dt_iso(order.created_at),
        "updated_at": dt_iso(order.updated_at),
        "rider_name": order.rider_name,
        "rider_phone": order.rider_phone,
    }


def find_shop_by_any_id(db: Session, shop_id: str) -> Optional[Shop]:
    """Lookup a shop supporting both 'shop_1' and 'shop-01' formats."""
    shop = db.query(Shop).filter(Shop.id == shop_id).first()
    if shop:
        return shop
    norm = normalize_shop_id(shop_id)
    if norm != shop_id:
        return db.query(Shop).filter(Shop.id == norm).first()
    return None


def get_shop_inventory_items(db: Session, shop_id: str, category: Optional[str] = None) -> List[Dict[str, Any]]:
    norm_id = normalize_shop_id(shop_id)
    rows = (
        db.query(ShopInventory)
        .join(MasterProduct, ShopInventory.master_product_id == MasterProduct.id)
        .options(
            joinedload(ShopInventory.master_product).joinedload(MasterProduct.category_rel),
            joinedload(ShopInventory.master_product).joinedload(MasterProduct.brand_rel),
            joinedload(ShopInventory.variant),
        )
        .filter(
            ShopInventory.shop_id == norm_id,
            MasterProduct.status != "archived",
        )
        .all()
    )
    serialized = [serialize_inventory_item(inv) for inv in rows]
    if category:
        cat_lower = category.strip().lower()
        serialized = [item for item in serialized if item["category"].lower() == cat_lower]
    return serialized


def get_inventory_item_dict(db: Session, inventory_id: str) -> Optional[Dict[str, Any]]:
    inv = (
        db.query(ShopInventory)
        .options(
            joinedload(ShopInventory.master_product).joinedload(MasterProduct.category_rel),
            joinedload(ShopInventory.master_product).joinedload(MasterProduct.brand_rel),
            joinedload(ShopInventory.variant),
        )
        .filter(ShopInventory.id == inventory_id)
        .first()
    )
    return serialize_inventory_item(inv) if inv else None
