import csv
import io
import os
import uuid
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, Response, UploadFile
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, joinedload

from app.database import get_db, normalize_shop_id
from app.models.brand import Brand
from app.models.category import Category
from app.models.custom_product_request import CustomProductRequest
from app.models.master_product import MasterProduct
from app.models.product_variant import ProductVariant
from app.models.shop import Shop
from app.models.shop_inventory import ShopInventory
from app.models.user import User
from app.schemas.catalog import (
    BrandResponse,
    BulkImportSummary,
    CategoryResponse,
    CustomProductRequestCreate,
    CustomProductRequestResponse,
    MasterProductCreate,
    MasterProductResponse,
    MasterProductUpdate,
)
from app.services.catalog_queries import dt_iso, serialize_master_product
from app.services.security import require_admin, require_shopkeeper_or_admin, verify_shop_ownership

router = APIRouter(prefix="/catalog", tags=["Master Catalogue"])


def _serialize_custom_request(req: CustomProductRequest, shop_name: Optional[str] = None) -> dict:
    return {
        "id": req.id,
        "shop_id": req.shop_id,
        "shop_name": shop_name or (req.shop.name if req.shop else req.shop_id),
        "product_name": req.product_name,
        "category": req.category,
        "subcategory": req.subcategory,
        "brand": req.brand,
        "unit": req.unit,
        "suggested_price": req.suggested_price,
        "notes": req.notes,
        "status": req.status,
        "created_at": dt_iso(req.created_at),
        "reviewed_at": dt_iso(req.reviewed_at) if req.reviewed_at else None,
    }


@router.get("/categories", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    """Retrieve all master product categories with active product counts."""
    categories = db.query(Category).order_by(Category.id).all()
    counts = dict(
        db.query(MasterProduct.category_id, func.count(MasterProduct.id))
        .filter(MasterProduct.status == "active")
        .group_by(MasterProduct.category_id)
        .all()
    )
    return [
        {
            "id": c.id,
            "name": c.name,
            "name_te": c.name_te or c.name,
            "name_hi": c.name_hi or c.name,
            "icon": c.icon or "🛒",
            "description": c.description,
            "product_count": counts.get(c.id, 0),
        }
        for c in categories
    ]


@router.get("/brands", response_model=List[BrandResponse])
def get_brands(db: Session = Depends(get_db)):
    """Retrieve all brand profiles with active product counts."""
    brands = db.query(Brand).order_by(Brand.name).all()
    counts = dict(
        db.query(MasterProduct.brand_id, func.count(MasterProduct.id))
        .filter(MasterProduct.status == "active")
        .group_by(MasterProduct.brand_id)
        .all()
    )
    return [
        {
            "id": b.id,
            "name": b.name,
            "description": b.description,
            "product_count": counts.get(b.id, 0),
        }
        for b in brands
    ]


@router.get("/products")
def search_master_products(
    query: Optional[str] = Query(None, description="Search across English, Telugu, Hindi, brand, or aliases"),
    category_id: Optional[str] = Query(None, description="Filter by category ID"),
    brand_id: Optional[str] = Query(None, description="Filter by brand ID"),
    status: Optional[str] = Query("active", description="Product status (active, draft, archived)"),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    """Search and browse central Master Product Catalogue with database pagination."""
    q = (
        db.query(MasterProduct)
        .options(
            joinedload(MasterProduct.category_rel),
            joinedload(MasterProduct.brand_rel),
            joinedload(MasterProduct.variants),
        )
    )

    if status:
        q = q.filter(MasterProduct.status == status)
    if category_id:
        q = q.outerjoin(Category, MasterProduct.category_id == Category.id).filter(
            or_(MasterProduct.category_id == category_id, Category.name == category_id)
        )
    if brand_id:
        q = q.outerjoin(Brand, MasterProduct.brand_id == Brand.id).filter(
            or_(MasterProduct.brand_id == brand_id, func.lower(Brand.name) == brand_id.lower())
        )

    all_candidates = q.order_by(MasterProduct.id).all()

    if query and query.strip():
        needle = query.strip().lower()
        filtered = []
        for p in all_candidates:
            cat_name = p.category_rel.name.lower() if p.category_rel else ""
            brand_name = p.brand_rel.name.lower() if p.brand_rel else ""
            if (
                needle in p.name.lower()
                or needle in p.english_name.lower()
                or (p.name_te and needle in p.name_te.lower())
                or (p.name_hi and needle in p.name_hi.lower())
                or needle in cat_name
                or (p.subcategory and needle in p.subcategory.lower())
                or needle in brand_name
                or any(needle in str(a).lower() for a in (p.search_aliases or []))
            ):
                filtered.append(p)
    else:
        filtered = all_candidates

    total = len(filtered)
    start = (page - 1) * limit
    paginated = filtered[start:start + limit]

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "products": [serialize_master_product(p) for p in paginated],
    }


@router.get("/products/{master_id}", response_model=MasterProductResponse)
def get_master_product_details(master_id: str, db: Session = Depends(get_db)):
    mp = (
        db.query(MasterProduct)
        .options(
            joinedload(MasterProduct.category_rel),
            joinedload(MasterProduct.brand_rel),
            joinedload(MasterProduct.variants),
        )
        .filter(MasterProduct.id == master_id)
        .first()
    )
    if not mp:
        raise HTTPException(status_code=404, detail="Master product not found")
    return serialize_master_product(mp)


def _create_master_product_in_db(db: Session, product_data: dict) -> MasterProduct:
    existing_count = db.query(MasterProduct).count()
    mp_id = f"mp_{existing_count + 1:03d}_{uuid.uuid4().hex[:4]}"

    aliases = list(product_data.get("search_aliases") or [])
    if product_data["name"].lower() not in [a.lower() for a in aliases]:
        aliases.append(product_data["name"].lower())

    mp = MasterProduct(
        id=mp_id,
        name=product_data["name"].strip(),
        english_name=(product_data.get("english_name") or product_data["name"]).strip(),
        category_id=product_data["category_id"],
        subcategory=product_data.get("subcategory") or "General",
        brand_id=product_data.get("brand_id"),
        description=product_data.get("description") or "",
        image_url=product_data.get("image_url") or "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60",
        name_te=product_data.get("name_te"),
        name_hi=product_data.get("name_hi"),
        search_aliases=aliases,
        barcode=product_data.get("barcode"),
        status="active",
    )
    db.add(mp)
    db.flush()

    for idx, v_data in enumerate(product_data.get("variants") or []):
        v_id = f"var_{mp_id}_{idx + 1}"
        qty = float(v_data.get("quantity", 1))
        unit = v_data.get("unit", "piece")
        var = ProductVariant(
            id=v_id,
            master_product_id=mp_id,
            variant_name=v_data.get("variant_name") or f"{qty} {unit}",
            quantity=qty,
            unit=unit,
            package_type=v_data.get("package_type", "Pouch"),
            mrp=float(v_data.get("mrp", 50.0)),
            default_price=float(v_data.get("default_price", 45.0)),
            sku=v_data.get("sku") or f"SKU-{mp_id.upper()}-{idx + 1}",
            barcode=v_data.get("barcode"),
        )
        db.add(var)

    db.flush()
    return mp


@router.post("/admin/products", response_model=MasterProductResponse)
def create_master_product(
    payload: MasterProductCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if not db.query(Category).filter(Category.id == payload.category_id).first():
        raise HTTPException(status_code=400, detail="Referenced category_id does not exist.")
    mp = _create_master_product_in_db(db, payload.model_dump())
    db.commit()
    return get_master_product_details(mp.id, db)


@router.put("/admin/products/{master_id}", response_model=MasterProductResponse)
def update_master_product(
    master_id: str,
    payload: MasterProductUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    mp = db.query(MasterProduct).filter(MasterProduct.id == master_id).first()
    if not mp:
        raise HTTPException(status_code=404, detail="Master product not found")

    updates = payload.model_dump(exclude_unset=True)
    for k, v in updates.items():
        if v is not None and hasattr(mp, k):
            setattr(mp, k, v)
    mp.updated_at = datetime.now(timezone.utc)
    db.commit()
    return get_master_product_details(master_id, db)


@router.delete("/admin/products/{master_id}")
def delete_master_product(
    master_id: str,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    mp = db.query(MasterProduct).filter(MasterProduct.id == master_id).first()
    if not mp:
        raise HTTPException(status_code=404, detail="Master product not found")
    mp.status = "archived"
    mp.updated_at = datetime.now(timezone.utc)
    db.commit()
    return {"status": "success", "message": f"Master product {master_id} archived successfully"}


@router.post("/admin/import-csv", response_model=BulkImportSummary)
async def bulk_import_csv(
    file: UploadFile = File(...),
    commit: bool = Query(False, description="Set to true to commit validated rows to database"),
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    content_bytes = await file.read()
    try:
        csv_text = content_bytes.decode("utf-8")
    except UnicodeDecodeError:
        csv_text = content_bytes.decode("latin-1")

    reader = csv.DictReader(io.StringIO(csv_text))
    rows = list(reader)

    existing_names = {row[0].strip().lower() for row in db.query(MasterProduct.name).all()}
    cat_by_name = {c.name.lower(): c.id for c in db.query(Category).all()}
    brand_by_name = {b.name.lower(): b.id for b in db.query(Brand).all()}

    preview = []
    valid_count = 0
    invalid_count = 0
    duplicate_count = 0

    for idx, row in enumerate(rows, start=1):
        errors = []
        name = (row.get("product_name") or "").strip()
        cat = (row.get("category") or "").strip()
        subcat = (row.get("subcategory") or "").strip()
        brand = (row.get("brand") or "Local / Unbranded").strip()
        var_name = (row.get("variant_name") or "").strip()
        unit = (row.get("unit") or "piece").strip()

        try:
            qty = float(row.get("quantity") or 1)
        except ValueError:
            errors.append("Invalid quantity format (must be numeric)")
            qty = 1.0

        if not name:
            errors.append("Missing product_name")
        if not cat:
            errors.append("Missing category")

        is_dup = name.lower() in existing_names
        if is_dup:
            duplicate_count += 1

        is_valid = len(errors) == 0
        if is_valid:
            valid_count += 1
        else:
            invalid_count += 1

        preview.append({
            "row_number": idx,
            "product_name": name,
            "category": cat,
            "brand": brand,
            "variant_name": var_name or f"{qty} {unit}",
            "quantity": qty,
            "unit": unit,
            "is_valid": is_valid,
            "is_duplicate": is_dup,
            "errors": errors,
        })

        if commit and is_valid and not is_dup:
            cat_id = cat_by_name.get(cat.lower(), "cat_essentials")
            brand_id = brand_by_name.get(brand.lower(), "brand_30")
            _create_master_product_in_db(db, {
                "name": name,
                "english_name": row.get("english_name") or name,
                "category_id": cat_id,
                "subcategory": subcat or "General",
                "brand_id": brand_id,
                "description": row.get("description", ""),
                "image_url": row.get("image_url") or "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60",
                "name_te": row.get("telugu_name"),
                "name_hi": row.get("hindi_name"),
                "search_aliases": [name.lower(), brand.lower()],
                "variants": [
                    {
                        "variant_name": var_name or f"{qty} {unit}",
                        "quantity": qty,
                        "unit": unit,
                        "package_type": "Pouch",
                        "mrp": 50.0,
                        "default_price": 45.0,
                    }
                ],
            })
            existing_names.add(name.lower())

    if commit:
        db.commit()

    return {
        "total_rows": len(rows),
        "valid_rows": valid_count,
        "invalid_rows": invalid_count,
        "duplicate_rows": duplicate_count,
        "preview": preview[:50],
    }


@router.get("/admin/sample-csv")
def download_sample_csv():
    csv_path = os.path.join(os.path.dirname(__file__), "..", "data", "master_catalog_sample_300.csv")
    if os.path.exists(csv_path):
        with open(csv_path, "r", encoding="utf-8") as f:
            content = f.read()
    else:
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "product_name", "category", "subcategory", "brand", "description",
            "english_name", "telugu_name", "hindi_name", "variant_name", "quantity", "unit", "image_url",
        ])
        content = output.getvalue()

    return Response(
        content=content,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=master_catalog_sample_300.csv"},
    )


@router.get("/admin/export-csv")
def export_catalogue_csv(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "product_id", "product_name", "category", "subcategory", "brand", "description",
        "english_name", "telugu_name", "hindi_name", "variant_count", "status",
    ])
    products = (
        db.query(MasterProduct)
        .options(
            joinedload(MasterProduct.category_rel),
            joinedload(MasterProduct.brand_rel),
            joinedload(MasterProduct.variants),
        )
        .order_by(MasterProduct.id)
        .all()
    )
    for p in products:
        writer.writerow([
            p.id,
            p.name,
            p.category_rel.name if p.category_rel else "",
            p.subcategory or "",
            p.brand_rel.name if p.brand_rel else "",
            p.description or "",
            p.english_name or "",
            p.name_te or "",
            p.name_hi or "",
            len(p.variants or []),
            p.status,
        ])

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=master_catalog_export.csv"},
    )


@router.post("/custom-request", response_model=CustomProductRequestResponse)
def submit_custom_product_request(
    payload: CustomProductRequestCreate,
    current_user: User = Depends(require_shopkeeper_or_admin),
    db: Session = Depends(get_db),
):
    norm_shop_id = normalize_shop_id(payload.shop_id)
    verify_shop_ownership(current_user, norm_shop_id)

    shop = db.query(Shop).filter(Shop.id == norm_shop_id).first()
    if not shop:
        raise HTTPException(status_code=404, detail="Referenced shop does not exist.")

    req_id = f"cpr_{uuid.uuid4().hex[:8]}"
    req = CustomProductRequest(
        id=req_id,
        shop_id=norm_shop_id,
        product_name=payload.product_name.strip(),
        category=payload.category.strip(),
        subcategory=payload.subcategory,
        brand=payload.brand or "Local / Unbranded",
        unit=payload.unit or "piece",
        suggested_price=float(payload.suggested_price),
        notes=payload.notes,
        status="pending",
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return _serialize_custom_request(req, shop_name=shop.name)


@router.get("/custom-requests", response_model=List[CustomProductRequestResponse])
def get_custom_product_requests(
    status: Optional[str] = None,
    current_user: User = Depends(require_shopkeeper_or_admin),
    db: Session = Depends(get_db),
):
    q = db.query(CustomProductRequest).options(joinedload(CustomProductRequest.shop))
    if status:
        q = q.filter(CustomProductRequest.status == status)
    if current_user.role == "shopkeeper" and current_user.shop_id:
        q = q.filter(CustomProductRequest.shop_id == normalize_shop_id(current_user.shop_id))
    rows = q.order_by(CustomProductRequest.created_at.desc()).all()
    return [_serialize_custom_request(r) for r in rows]


@router.patch("/custom-requests/{req_id}", response_model=CustomProductRequestResponse)
def review_custom_product_request(
    req_id: str,
    status: str = Query(..., pattern="^(approved|rejected)$"),
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    req = (
        db.query(CustomProductRequest)
        .options(joinedload(CustomProductRequest.shop))
        .filter(CustomProductRequest.id == req_id)
        .first()
    )
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")

    req.status = status
    req.reviewed_at = datetime.now(timezone.utc)

    if status == "approved":
        cat = db.query(Category).filter(func.lower(Category.name) == req.category.lower()).first()
        cat_id = cat.id if cat else "cat_essentials"
        brand = db.query(Brand).filter(func.lower(Brand.name) == (req.brand or "").lower()).first()
        brand_id = brand.id if brand else "brand_30"

        new_mp = _create_master_product_in_db(db, {
            "name": req.product_name,
            "category_id": cat_id,
            "subcategory": req.subcategory or "General",
            "brand_id": brand_id,
            "description": f"Approved custom product from {req.shop_id}: {req.notes or ''}",
            "image_url": "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60",
            "variants": [
                {
                    "variant_name": f"1 {req.unit}",
                    "quantity": 1,
                    "unit": req.unit,
                    "package_type": "Pouch",
                    "mrp": round(req.suggested_price * 1.15, 1),
                    "default_price": req.suggested_price,
                }
            ],
        })
        var = db.query(ProductVariant).filter(ProductVariant.master_product_id == new_mp.id).first()
        if var:
            inv_id = f"inv_{req.shop_id}_{var.id}"
            existing_inv = db.query(ShopInventory).filter(
                ShopInventory.shop_id == req.shop_id,
                ShopInventory.variant_id == var.id,
            ).first()
            if not existing_inv:
                db.add(ShopInventory(
                    id=inv_id,
                    shop_id=req.shop_id,
                    master_product_id=new_mp.id,
                    variant_id=var.id,
                    price=float(req.suggested_price),
                    mrp=round(float(req.suggested_price) * 1.15, 1),
                    stock_quantity=20,
                    is_available=True,
                    discount_percent=0.0,
                ))

    db.commit()
    db.refresh(req)
    return _serialize_custom_request(req)
