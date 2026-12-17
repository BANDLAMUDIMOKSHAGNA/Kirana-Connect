from typing import List, Optional
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.brand import Brand
from app.models.category import Category
from app.models.master_product import MasterProduct
from app.models.product_variant import ProductVariant
from app.models.shop_inventory import ShopInventory
from app.models.user import User
from app.schemas.product import ProductCreate, ProductResponse, ProductUpdate
from app.services.catalog_queries import (
    find_shop_by_any_id,
    get_inventory_item_dict,
    get_shop_inventory_items,
)
from app.services.security import require_shopkeeper_or_admin, verify_shop_ownership

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("/{shop_id}", response_model=List[ProductResponse])
def get_shop_products(
    shop_id: str,
    category: Optional[str] = Query(None, description="Filter products by category"),
    db: Session = Depends(get_db),
):
    shop = find_shop_by_any_id(db, shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found.")
    return get_shop_inventory_items(db, shop.id, category=category)


@router.get("/item/{product_id}", response_model=ProductResponse)
def get_single_product(product_id: str, db: Session = Depends(get_db)):
    product = get_inventory_item_dict(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    return product


@router.post("", response_model=ProductResponse)
def create_product(
    product: ProductCreate,
    current_user: User = Depends(require_shopkeeper_or_admin),
    db: Session = Depends(get_db),
):
    shop = find_shop_by_any_id(db, product.shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Referenced shop does not exist.")
    verify_shop_ownership(current_user, shop.id)

    cat = db.query(Category).filter(func.lower(Category.name) == product.category.strip().lower()).first()
    cat_id = cat.id if cat else "cat_essentials"
    local_brand = db.query(Brand).filter(Brand.id == "brand_30").first()
    brand_id = local_brand.id if local_brand else None

    mp_id = f"mp_{uuid.uuid4().hex[:8]}"
    var_id = f"var_{mp_id}_1"
    inv_id = f"inv_{shop.id}_{var_id}"

    mp = MasterProduct(
        id=mp_id,
        name=product.name.strip(),
        english_name=product.name.strip(),
        category_id=cat_id,
        subcategory="General",
        brand_id=brand_id,
        description=f"Shop product: {product.name}",
        image_url=product.image_url or "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60",
        name_te=product.name_te,
        name_hi=product.name_hi,
        search_aliases=list(product.tags or [product.name.lower()]),
        status="active",
    )
    var = ProductVariant(
        id=var_id,
        master_product_id=mp_id,
        variant_name=f"1 {product.unit}",
        quantity=1.0,
        unit=product.unit,
        package_type="Pouch",
        mrp=round(float(product.price) * 1.15, 1),
        default_price=float(product.price),
        sku=f"SKU-{mp_id.upper()}-1",
    )
    inv = ShopInventory(
        id=inv_id,
        shop_id=shop.id,
        master_product_id=mp_id,
        variant_id=var_id,
        price=float(product.price),
        mrp=round(float(product.price) * 1.15, 1),
        stock_quantity=int(product.stock_quantity),
        is_available=bool(product.is_available and product.stock_quantity > 0),
        discount_percent=0.0,
    )

    db.add(mp)
    db.flush()
    db.add(var)
    db.flush()
    db.add(inv)
    db.commit()

    return get_inventory_item_dict(db, inv.id)


@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: str,
    updates: ProductUpdate,
    current_user: User = Depends(require_shopkeeper_or_admin),
    db: Session = Depends(get_db),
):
    inv = db.query(ShopInventory).filter(ShopInventory.id == product_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Product not found.")
    verify_shop_ownership(current_user, inv.shop_id)

    data = updates.model_dump(exclude_unset=True)
    if "price" in data and data["price"] is not None:
        if data["price"] < 0:
            raise HTTPException(status_code=400, detail="Price cannot be negative.")
        inv.price = float(data["price"])
    if "stock_quantity" in data and data["stock_quantity"] is not None:
        if data["stock_quantity"] < 0:
            raise HTTPException(status_code=400, detail="Stock quantity cannot be negative.")
        inv.stock_quantity = int(data["stock_quantity"])
        if inv.stock_quantity <= 0:
            inv.is_available = False
    if "is_available" in data and data["is_available"] is not None:
        inv.is_available = bool(data["is_available"])

    db.commit()
    return get_inventory_item_dict(db, inv.id)


@router.delete("/{product_id}")
def delete_product(
    product_id: str,
    current_user: User = Depends(require_shopkeeper_or_admin),
    db: Session = Depends(get_db),
):
    inv = db.query(ShopInventory).filter(ShopInventory.id == product_id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Product not found.")
    verify_shop_ownership(current_user, inv.shop_id)

    db.delete(inv)
    db.commit()
    return {"message": "Product successfully deleted."}
