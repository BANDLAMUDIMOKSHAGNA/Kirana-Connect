from fastapi import APIRouter, HTTPException, Query, UploadFile, File, Form, Response
from typing import Optional, List
import io
import csv

from app.database import db
from app.schemas.catalog import (
    CategoryResponse,
    BrandResponse,
    MasterProductResponse,
    MasterProductCreate,
    MasterProductUpdate,
    CustomProductRequestCreate,
    CustomProductRequestResponse,
    BulkImportSummary
)

router = APIRouter(prefix="/catalog", tags=["Master Catalogue"])

@router.get("/categories", response_model=List[CategoryResponse])
def get_categories():
    """Retrieve all master product categories with product counts."""
    categories = []
    for c in db.categories:
        count = sum(1 for p in db.master_products.values() if p.get("category_id") == c["id"] and p.get("status") == "active")
        categories.append({
            "id": c["id"],
            "name": c["name"],
            "name_te": c.get("name_te", c["name"]),
            "name_hi": c.get("name_hi", c["name"]),
            "icon": c.get("icon", "🛒"),
            "description": c.get("description"),
            "product_count": count
        })
    return categories

@router.get("/brands", response_model=List[BrandResponse])
def get_brands():
    """Retrieve all brand profiles with associated product counts."""
    brands = []
    for b in db.brands.values():
        count = sum(1 for p in db.master_products.values() if p.get("brand_id") == b["id"] and p.get("status") == "active")
        brands.append({
            "id": b["id"],
            "name": b["name"],
            "description": b.get("description"),
            "product_count": count
        })
    return sorted(brands, key=lambda x: x["name"])

@router.get("/products")
def search_master_products(
    query: Optional[str] = Query(None, description="Search across English, Telugu, Hindi, brand, or aliases"),
    category_id: Optional[str] = Query(None, description="Filter by category ID"),
    brand_id: Optional[str] = Query(None, description="Filter by brand ID"),
    status: Optional[str] = Query("active", description="Product status (active, draft, archived)"),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=200)
):
    """Search and browse central Master Product Catalogue."""
    return db.get_master_products(
        query=query,
        category_id=category_id,
        brand_id=brand_id,
        status=status,
        page=page,
        limit=limit
    )

@router.get("/products/{master_id}", response_model=MasterProductResponse)
def get_master_product_details(master_id: str):
    """Retrieve complete master product details including all packaging variants."""
    product = db.get_master_product(master_id)
    if not product:
        raise HTTPException(status_code=404, detail="Master product not found")
    return product

@router.post("/admin/products", response_model=MasterProductResponse)
def create_master_product(payload: MasterProductCreate):
    """Admin endpoint to create a new master product with variants."""
    new_product = db.create_master_product(payload.dict())
    return new_product

@router.put("/admin/products/{master_id}", response_model=MasterProductResponse)
def update_master_product(master_id: str, payload: MasterProductUpdate):
    """Admin endpoint to update master product metadata and translations."""
    updated = db.update_master_product(master_id, payload.dict(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Master product not found")
    return updated

@router.delete("/admin/products/{master_id}")
def delete_master_product(master_id: str):
    """Admin endpoint to safely archive / soft-delete a master product."""
    success = db.delete_master_product(master_id)
    if not success:
        raise HTTPException(status_code=404, detail="Master product not found")
    return {"status": "success", "message": f"Master product {master_id} archived successfully"}

@router.post("/admin/import-csv", response_model=BulkImportSummary)
async def bulk_import_csv(
    file: UploadFile = File(...),
    commit: bool = Query(False, description="Set to true to commit validated rows to database")
):
    """
    Bulk import master products from CSV.
    Validates required columns, checks for duplicates, and provides summary.
    """
    content_bytes = await file.read()
    try:
        csv_text = content_bytes.decode("utf-8")
    except UnicodeDecodeError:
        csv_text = content_bytes.decode("latin-1")
        
    summary = db.validate_and_import_csv(csv_text, commit=commit)
    return summary

@router.get("/admin/sample-csv")
def download_sample_csv():
    """Download the 300+ realistic master product CSV template."""
    import os
    csv_path = os.path.join(os.path.dirname(__file__), "..", "data", "master_catalog_sample_300.csv")
    if os.path.exists(csv_path):
        with open(csv_path, "r", encoding="utf-8") as f:
            content = f.read()
    else:
        # Generate on the fly
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "product_name", "category", "subcategory", "brand", "description",
            "english_name", "telugu_name", "hindi_name", "variant_name", "quantity", "unit", "image_url"
        ])
        content = output.getvalue()

    return Response(
        content=content,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=master_catalog_sample_300.csv"}
    )

@router.get("/admin/export-csv")
def export_catalogue_csv():
    """Export the entire live Master Product Catalogue as a downloadable CSV."""
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "product_id", "product_name", "category", "subcategory", "brand", "description",
        "english_name", "telugu_name", "hindi_name", "variant_count", "status"
    ])
    for p in db.master_products.values():
        var_count = sum(1 for v in db.product_variants.values() if v.get("master_product_id") == p["id"])
        writer.writerow([
            p["id"], p["name"], p["category"], p.get("subcategory", ""), p.get("brand", ""),
            p.get("description", ""), p.get("english_name", ""), p.get("name_te", ""),
            p.get("name_hi", ""), var_count, p.get("status", "active")
        ])
        
    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=master_catalog_export.csv"}
    )

# -------------------------------------------------------------
# Custom Product Requests
# -------------------------------------------------------------
@router.post("/custom-request", response_model=CustomProductRequestResponse)
def submit_custom_product_request(payload: CustomProductRequestCreate):
    """Shopkeepers submit requests for missing products to be reviewed by admin."""
    req = db.create_custom_product_request(payload.dict())
    return req

@router.get("/custom-requests", response_model=List[CustomProductRequestResponse])
def get_custom_product_requests(status: Optional[str] = None):
    """List shopkeeper custom product requests for admin review."""
    return db.get_custom_product_requests(status=status)

@router.patch("/custom-requests/{req_id}", response_model=CustomProductRequestResponse)
def review_custom_product_request(req_id: str, status: str = Query(..., pattern="^(approved|rejected)$")):
    """Admin approves or rejects a custom product submission."""
    updated = db.update_custom_product_request(req_id, status)
    if not updated:
        raise HTTPException(status_code=404, detail="Request not found")
    return updated
