from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from app.schemas.product import ProductResponse, ProductCreate, ProductUpdate
from app.database import db

router = APIRouter(prefix="/products", tags=["Products"])

@router.get("/{shop_id}", response_model=List[ProductResponse])
def get_shop_products(
    shop_id: str,
    category: Optional[str] = Query(None, description="Filter products by category")
):
    shop = db.get_shop(shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Shop not found.")
    return db.get_products_by_shop(shop_id, category=category)

@router.get("/item/{product_id}", response_model=ProductResponse)
def get_single_product(product_id: str):
    product = db.get_product(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    return product

@router.post("", response_model=ProductResponse)
def create_product(product: ProductCreate):
    shop = db.get_shop(product.shop_id)
    if not shop:
        raise HTTPException(status_code=404, detail="Referenced shop does not exist.")
    created = db.add_product(product.model_dump())
    return created

@router.put("/{product_id}", response_model=ProductResponse)
def update_product(product_id: str, updates: ProductUpdate):
    updated = db.update_product(product_id, updates.model_dump(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Product not found.")
    return updated

@router.delete("/{product_id}")
def delete_product(product_id: str):
    success = db.delete_product(product_id)
    if not success:
        raise HTTPException(status_code=404, detail="Product not found.")
    return {"message": "Product successfully deleted."}
