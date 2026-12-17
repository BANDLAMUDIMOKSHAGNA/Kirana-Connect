"""
Idempotent Database Seeding Script for Kirana Connect.
Seeds Categories, Brands, Master Products (361+), Product Variants (621+),
Sample Shops, Initial Shop Inventory (without overwriting existing prices/stock),
Multilingual Voice Aliases, Custom Product Requests, Complaints, and Demo Users.

Usage:
    python -m app.database.seed
"""
from datetime import datetime, timezone
from typing import Dict, List
import sys
from pathlib import Path

from sqlalchemy.orm import Session

# Allow running directly as python -m app.database.seed
backend_dir = Path(__file__).resolve().parent.parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.config import settings
from app.database.session import SessionLocal
from app.data.master_products_data import (
    CATEGORIES,
    BRANDS,
    MASTER_PRODUCTS,
    PRODUCT_VARIANTS,
)
from app.models.category import Category
from app.models.brand import Brand
from app.models.master_product import MasterProduct, ProductAlias
from app.models.product_variant import ProductVariant
from app.models.shop import Shop
from app.models.shop_inventory import ShopInventory
from app.models.custom_product_request import CustomProductRequest
from app.models.order import Complaint
from app.models.user import User
from app.services.security import hash_password


SHOPS_DATA: List[dict] = [
    {
        "id": "shop_1",
        "name": "Sri Lakshmi Kirana Store",
        "owner_name": "K. Venkata Rao",
        "phone": "9848012345",
        "address": "Main Road, Brodipet 4th Line, Guntur",
        "town": "Guntur",
        "category": "Kirana & General Provisions",
        "distance_km": 1.2,
        "is_open": True,
        "rating": 4.8,
        "total_reviews": 142,
        "image_url": "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=500&auto=format&fit=crop&q=60",
        "upi_id": "srilakshmi@okhdfcbank",
        "status": "approved",
        "approved": True,
        "latitude": 16.3052,
        "longitude": 80.4412,
        "delivery_time": "20-30 mins",
    },
    {
        "id": "shop_2",
        "name": "Balaji General Stores",
        "owner_name": "P. Srinivasa Murthy",
        "phone": "9440156789",
        "address": "Near Venkateswara Temple, Arundelpet, Guntur",
        "town": "Guntur",
        "category": "Grocery & General Store",
        "distance_km": 2.5,
        "is_open": True,
        "rating": 4.6,
        "total_reviews": 98,
        "image_url": "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=500&auto=format&fit=crop&q=60",
        "upi_id": "balajistores@ybl",
        "status": "approved",
        "approved": True,
        "latitude": 16.3015,
        "longitude": 80.4370,
        "delivery_time": "25-35 mins",
    },
    {
        "id": "shop_3",
        "name": "Sai Ram Kirana",
        "owner_name": "M. Satyanarayana",
        "phone": "9988223344",
        "address": "Beside Market Yard, Kothapet, Guntur",
        "town": "Guntur",
        "category": "Wholesale & Daily Staples",
        "distance_km": 3.0,
        "is_open": True,
        "rating": 4.3,
        "total_reviews": 64,
        "image_url": "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60",
        "upi_id": "sairamkirana@icici",
        "status": "approved",
        "approved": True,
        "latitude": 16.2950,
        "longitude": 80.4520,
        "delivery_time": "25-35 mins",
    },
    {
        "id": "shop_4",
        "name": "Anand Organic Kirana & Provisions",
        "owner_name": "Anand Kumar",
        "phone": "9877012345",
        "address": "Pillar 142, KPHB Colony, Kukatpally, Hyderabad",
        "town": "Hyderabad",
        "category": "Organic & Provisions",
        "distance_km": 1.5,
        "is_open": False,
        "rating": 5.0,
        "total_reviews": 0,
        "image_url": "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=500&auto=format&fit=crop&q=60",
        "upi_id": "anandorganic@upi",
        "status": "pending",
        "approved": False,
        "latitude": 17.4938,
        "longitude": 78.3980,
        "delivery_time": "30-40 mins",
    },
]

DEMO_USERS_DATA: List[dict] = [
    {
        "id": "cust_1",
        "name": "Rahul Sharma",
        "phone": "9876543210",
        "email": "rahul@gmail.com",
        "password": "password123",
        "role": "customer",
        "address": "Plot 42, Silicon Valley, Madhapur, Hyderabad",
        "town": "Madhapur, Hyderabad",
        "shop_id": None,
    },
    {
        "id": "cust_2",
        "name": "Priya Reddy",
        "phone": "9849098490",
        "email": "priya.reddy@gmail.com",
        "password": "password123",
        "role": "customer",
        "address": "Flat 302, Green Towers, Road No 36, Jubilee Hills, Hyderabad",
        "town": "Jubilee Hills, Hyderabad",
        "shop_id": None,
    },
    {
        "id": "cust_3",
        "name": "Srinivas Rao",
        "phone": "9866011223",
        "email": "srinivas.rao@gmail.com",
        "password": "password123",
        "role": "customer",
        "address": "Door 12-4, 4th Line, Arundelpet, Guntur",
        "town": "Arundelpet, Guntur",
        "shop_id": None,
    },
    {
        "id": "shop_owner_1",
        "name": "K. Venkatesh Rao",
        "phone": "9848012345",
        "email": "venkat@srilakshmi.in",
        "password": "password123",
        "role": "shopkeeper",
        "shop_id": "shop_1",
        "address": "Main Road, Madhapur, Hyderabad",
        "town": "Madhapur, Hyderabad",
    },
    {
        "id": "shop_owner_2",
        "name": "Ramesh Patel",
        "phone": "9440156789",
        "email": "ramesh@balaji.in",
        "password": "password123",
        "role": "shopkeeper",
        "shop_id": "shop_2",
        "address": "Near Hanuman Temple, Jubilee Hills, Hyderabad",
        "town": "Jubilee Hills, Hyderabad",
    },
    {
        "id": "shop_owner_3",
        "name": "M. Satyanarayana",
        "phone": "9988223344",
        "email": "sairam@kirana.in",
        "password": "password123",
        "role": "shopkeeper",
        "shop_id": "shop_3",
        "address": "Beside Market Yard, Kothapet, Guntur",
        "town": "Guntur",
    },
    {
        "id": "shop_owner_4",
        "name": "Anand Kumar",
        "phone": "9877012345",
        "email": "anand@pending.in",
        "password": "password123",
        "role": "shopkeeper",
        "shop_id": "shop_4",
        "address": "Pillar 142, KPHB Colony, Kukatpally, Hyderabad",
        "town": "Hyderabad",
    },
    {
        "id": "admin_1",
        "name": "Kirana Connect Admin",
        "phone": "9000000000",
        "email": "admin@kiranaconnect.in",
        "password": "admin123",
        "role": "admin",
        "shop_id": None,
        "address": "Kirana Connect Central HQ, Hyderabad",
        "town": "Hyderabad",
    },
]


def _parse_dt(iso_str: str | None) -> datetime:
    if not iso_str:
        return datetime.now(timezone.utc)
    try:
        return datetime.fromisoformat(iso_str.replace("Z", "+00:00"))
    except Exception:
        return datetime.now(timezone.utc)


def seed_database(db: Session, include_demo_users: bool | None = None) -> Dict[str, int]:
    """
    Idempotently seeds the PostgreSQL/SQLite database.
    - Never duplicates categories, brands, master products, variants, or aliases.
    - Never overwrites existing shopkeeper inventory prices or stock quantities.
    - Only creates demo accounts in non-production environments (or when SEED_DEMO_USERS=true).
    """
    stats = {
        "categories_inserted": 0,
        "brands_inserted": 0,
        "master_products_inserted": 0,
        "variants_inserted": 0,
        "shops_inserted": 0,
        "inventory_inserted": 0,
        "aliases_inserted": 0,
        "users_inserted": 0,
    }

    # 1. Categories
    existing_cat_ids = {row[0] for row in db.query(Category.id).all()}
    for c in CATEGORIES:
        if c["id"] not in existing_cat_ids:
            db.add(Category(
                id=c["id"],
                name=c["name"],
                name_te=c.get("name_te"),
                name_hi=c.get("name_hi"),
                icon=c.get("icon", "🛒"),
                color=c.get("color", "#F0FDF4"),
                description=c.get("description"),
            ))
            stats["categories_inserted"] += 1
    db.flush()

    # 2. Brands
    existing_brand_ids = {row[0] for row in db.query(Brand.id).all()}
    existing_brand_names = {row[0].lower() for row in db.query(Brand.name).all()}
    for b in BRANDS:
        if b["id"] not in existing_brand_ids and b["name"].lower() not in existing_brand_names:
            db.add(Brand(
                id=b["id"],
                name=b["name"],
                description=b.get("description"),
                logo_url=b.get("logo_url"),
            ))
            existing_brand_ids.add(b["id"])
            existing_brand_names.add(b["name"].lower())
            stats["brands_inserted"] += 1
    db.flush()

    # 3. Master Products
    existing_mp_ids = {row[0] for row in db.query(MasterProduct.id).all()}
    for mp in MASTER_PRODUCTS:
        if mp["id"] not in existing_mp_ids:
            db.add(MasterProduct(
                id=mp["id"],
                name=mp["name"],
                english_name=mp.get("english_name") or mp["name"],
                category_id=mp["category_id"],
                subcategory=mp.get("subcategory"),
                brand_id=mp.get("brand_id"),
                description=mp.get("description"),
                image_url=mp.get("image_url", ""),
                name_te=mp.get("name_te"),
                name_hi=mp.get("name_hi"),
                search_aliases=list(mp.get("search_aliases") or []),
                barcode=mp.get("barcode"),
                status=mp.get("status", "active"),
                created_at=_parse_dt(mp.get("created_at")),
                updated_at=_parse_dt(mp.get("updated_at")),
            ))
            existing_mp_ids.add(mp["id"])
            stats["master_products_inserted"] += 1
    db.flush()

    # 4. Product Variants
    existing_var_ids = {row[0] for row in db.query(ProductVariant.id).all()}
    variants_by_mp: Dict[str, List[dict]] = {}
    for v in PRODUCT_VARIANTS:
        variants_by_mp.setdefault(v["master_product_id"], []).append(v)
        if v["id"] not in existing_var_ids:
            db.add(ProductVariant(
                id=v["id"],
                master_product_id=v["master_product_id"],
                variant_name=v["variant_name"],
                quantity=float(v["quantity"]),
                unit=v["unit"],
                package_type=v.get("package_type", "Pouch"),
                mrp=float(v["mrp"]),
                default_price=float(v["default_price"]),
                sku=v.get("sku"),
                barcode=v.get("barcode"),
            ))
            existing_var_ids.add(v["id"])
            stats["variants_inserted"] += 1
    db.flush()

    # 5. Shops
    existing_shop_ids = {row[0] for row in db.query(Shop.id).all()}
    for s in SHOPS_DATA:
        if s["id"] not in existing_shop_ids:
            db.add(Shop(
                id=s["id"],
                name=s["name"],
                owner_name=s["owner_name"],
                phone=s["phone"],
                address=s["address"],
                town=s["town"],
                category=s.get("category", "Kirana & General Provisions"),
                distance_km=float(s.get("distance_km", 1.2)),
                is_open=bool(s.get("is_open", True)),
                rating=float(s.get("rating", 4.5)),
                total_reviews=int(s.get("total_reviews", 0)),
                image_url=s.get("image_url", ""),
                upi_id=s.get("upi_id", ""),
                status=s.get("status", "approved"),
                approved=bool(s.get("approved", True)),
                latitude=s.get("latitude"),
                longitude=s.get("longitude"),
                delivery_time=s.get("delivery_time", "25-35 mins"),
                created_at=_parse_dt(s.get("created_at")),
            ))
            existing_shop_ids.add(s["id"])
            stats["shops_inserted"] += 1
    db.flush()

    # 6. Initial Shop Inventory (Never overwrite existing shop_id + variant_id records!)
    existing_inv_pairs = {
        (row[0], row[1]) for row in db.query(ShopInventory.shop_id, ShopInventory.variant_id).all()
    }
    existing_inv_ids = {row[0] for row in db.query(ShopInventory.id).all()}

    def _add_inv_if_missing(inv_id: str, shop_id: str, mp_id: str, var: dict, price: float, stock: int, is_avail: bool, discount: float):
        if (shop_id, var["id"]) in existing_inv_pairs or inv_id in existing_inv_ids:
            return
        db.add(ShopInventory(
            id=inv_id,
            shop_id=shop_id,
            master_product_id=mp_id,
            variant_id=var["id"],
            price=float(price),
            mrp=float(var["mrp"]),
            stock_quantity=int(stock),
            is_available=bool(is_avail),
            discount_percent=float(discount),
            custom_image_url=None,
        ))
        existing_inv_pairs.add((shop_id, var["id"]))
        existing_inv_ids.add(inv_id)
        stats["inventory_inserted"] += 1

    # Shop 1: First 75 items + at least 4 popular items from each of the 22 categories (Sugar, Milk, Tea, Biscuits, etc.)
    shop1_mps_map: Dict[str, dict] = {mp["id"]: mp for mp in MASTER_PRODUCTS[:75]}
    cat_counts_s1: Dict[str, int] = {}
    for mp in MASTER_PRODUCTS:
        cid = mp["category_id"]
        cat_counts_s1[cid] = cat_counts_s1.get(cid, 0)
        if mp["id"] in shop1_mps_map:
            cat_counts_s1[cid] += 1
        elif cat_counts_s1[cid] < 4:
            shop1_mps_map[mp["id"]] = mp
            cat_counts_s1[cid] += 1

    for mp in shop1_mps_map.values():
        for var in variants_by_mp.get(mp["id"], [])[:2]:
            _add_inv_if_missing(
                f"inv_shop1_{var['id']}", "shop_1", mp["id"], var,
                price=float(var["default_price"]), stock=80, is_avail=True, discount=0.0
            )

    # Shop 2: items 10:75 + 100:115, +5% price variance & 5% discount
    for mp in MASTER_PRODUCTS[10:75] + MASTER_PRODUCTS[100:115]:
        for var in variants_by_mp.get(mp["id"], [])[:1]:
            _add_inv_if_missing(
                f"inv_shop2_{var['id']}", "shop_2", mp["id"], var,
                price=round(float(var["default_price"]) * 1.05, 1), stock=45, is_avail=True, discount=5.0
            )

    # Shop 3: items 5:60, -2% price variance, periodic out-of-stock
    for idx, mp in enumerate(MASTER_PRODUCTS[5:60]):
        for var in variants_by_mp.get(mp["id"], [])[:1]:
            stock = 0 if idx % 8 == 0 else 30
            _add_inv_if_missing(
                f"inv_shop3_{var['id']}", "shop_3", mp["id"], var,
                price=round(float(var["default_price"]) * 0.98, 1),
                stock=stock,
                is_avail=(stock > 0),
                discount=(8.0 if stock > 0 else 0.0),
            )
    db.flush()

    # 7. Seed sample Custom Product Request & Complaint
    if not db.query(CustomProductRequest).filter(CustomProductRequest.id == "cpr_1").first():
        db.add(CustomProductRequest(
            id="cpr_1",
            shop_id="shop_1",
            product_name="Apsara 0.7mm Lead Sticks",
            category="Stationery",
            subcategory="Pencils",
            brand="Apsara",
            unit="box",
            suggested_price=25.0,
            notes="Fast selling replacement lead box for clutch pencils.",
            status="pending",
        ))

    if not db.query(Complaint).filter(Complaint.id == "CMP-101").first():
        db.add(Complaint(
            id="CMP-101",
            order_id="ORD-998",
            customer_name="Sita Devi",
            customer_phone="9123456780",
            shop_name="Balaji General Stores",
            issue="Broken packaging on sugar packet",
            status="Resolved",
            resolution="Refund issued via store credit.",
        ))

    # 8. Seed Multilingual Voice Aliases into product_aliases
    try:
        from app.services.voice_agent.alias_registry import SEED_ALIASES
        existing_aliases = {row[0].lower() for row in db.query(ProductAlias.alias).all()}
        for idx, entry in enumerate(SEED_ALIASES, start=1):
            alias_clean = entry["alias"].strip()
            alias_lower = alias_clean.lower()
            mp_id = entry["mp_id"]
            if alias_lower not in existing_aliases and mp_id in existing_mp_ids:
                db.add(ProductAlias(
                    id=f"alias_seed_{idx}",
                    master_product_id=mp_id,
                    alias=alias_lower,
                    language=entry.get("lang", "en"),
                ))
                existing_aliases.add(alias_lower)
                stats["aliases_inserted"] += 1
    except Exception as exc:
        print(f"Warning: could not seed voice aliases: {exc}")

    # 9. Demo Users (never seed weak default passwords in production unless SEED_DEMO_USERS=true)
    should_seed_users = include_demo_users if include_demo_users is not None else (
        (not settings.is_production) or settings.SEED_DEMO_USERS
    )
    if should_seed_users:
        existing_phones = {row[0] for row in db.query(User.phone).all()}
        existing_user_ids = {row[0] for row in db.query(User.id).all()}
        for u in DEMO_USERS_DATA:
            if u["id"] not in existing_user_ids and u["phone"] not in existing_phones:
                db.add(User(
                    id=u["id"],
                    name=u["name"],
                    phone=u["phone"],
                    email=u.get("email"),
                    password_hash=hash_password(u["password"]),
                    role=u["role"],
                    address=u.get("address"),
                    town=u.get("town", "Guntur"),
                    shop_id=u.get("shop_id"),
                    status="Active",
                ))
                existing_phones.add(u["phone"])
                existing_user_ids.add(u["id"])
                stats["users_inserted"] += 1

    db.commit()
    return stats


def main():
    print("Seeding Kirana Connect database...")
    db = SessionLocal()
    try:
        stats = seed_database(db)
        print(f"Seeding complete: {stats}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
