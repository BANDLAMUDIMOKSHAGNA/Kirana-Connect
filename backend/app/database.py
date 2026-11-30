"""
In-memory relational datastore mirroring Supabase PostgreSQL tables.
Fully supports Master Product Catalogue (350+ items), Product Variants,
Shop-Specific Inventory, Multi-tenant Kirana Stores, CSV Bulk Import,
and Custom Product Review Workflows.
"""
from datetime import datetime, timezone
from typing import Dict, List, Optional, Any
import uuid
import csv
import io

from app.data.master_products_data import (
    CATEGORIES,
    BRANDS,
    MASTER_PRODUCTS,
    PRODUCT_VARIANTS
)

# Initial 4 Shops
SHOPS_DATA = [
    {
        "id": "shop_1",
        "name": "Sri Lakshmi Kirana Store",
        "owner_name": "K. Venkata Rao",
        "phone": "9848012345",
        "address": "Main Road, Brodipet 4th Line, Guntur",
        "town": "Guntur",
        "distance_km": 1.2,
        "is_open": True,
        "rating": 4.8,
        "total_reviews": 142,
        "image_url": "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=500&auto=format&fit=crop&q=60",
        "upi_id": "srilakshmi@okhdfcbank",
        "status": "approved",
        "latitude": 16.3052,
        "longitude": 80.4412,
        "created_at": "2026-01-10T10:00:00Z"
    },
    {
        "id": "shop_2",
        "name": "Balaji General Stores",
        "owner_name": "P. Srinivasa Murthy",
        "phone": "9440156789",
        "address": "Near Venkateswara Temple, Arundelpet, Guntur",
        "town": "Guntur",
        "distance_km": 2.5,
        "is_open": True,
        "rating": 4.6,
        "total_reviews": 98,
        "image_url": "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=500&auto=format&fit=crop&q=60",
        "upi_id": "balajistores@ybl",
        "status": "approved",
        "latitude": 16.3015,
        "longitude": 80.4370,
        "created_at": "2026-01-12T11:30:00Z"
    },
    {
        "id": "shop_3",
        "name": "Sai Ram Kirana",
        "owner_name": "M. Satyanarayana",
        "phone": "9988223344",
        "address": "Beside Market Yard, Kothapet, Guntur",
        "town": "Guntur",
        "distance_km": 3.0,
        "is_open": True,
        "rating": 4.3,
        "total_reviews": 64,
        "image_url": "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60",
        "upi_id": "sairamkirana@icici",
        "status": "approved",
        "latitude": 16.2950,
        "longitude": 80.4520,
        "created_at": "2026-01-15T09:00:00Z"
    },
    {
        "id": "shop_4",
        "name": "Anand Organic Kirana & Provisions",
        "owner_name": "Anand Kumar",
        "phone": "9877012345",
        "address": "Pillar 142, KPHB Colony, Kukatpally, Hyderabad",
        "town": "Hyderabad",
        "distance_km": 1.5,
        "is_open": False,
        "rating": 5.0,
        "total_reviews": 0,
        "image_url": "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=500&auto=format&fit=crop&q=60",
        "upi_id": "anandorganic@upi",
        "status": "pending",
        "latitude": 17.4938,
        "longitude": 78.3980,
        "created_at": "2026-02-10T14:00:00Z"
    }
]

class Database:
    def __init__(self):
        self.users: Dict[str, dict] = {
            "cust_1": {
                "id": "cust_1",
                "name": "Rahul Sharma",
                "phone": "9876543210",
                "email": "rahul@gmail.com",
                "password": "password123",
                "role": "customer",
                "address": "Plot 42, Silicon Valley, Madhapur, Hyderabad",
                "town": "Madhapur, Hyderabad",
                "created_at": "2026-01-01T00:00:00Z"
            },
            "cust_2": {
                "id": "cust_2",
                "name": "Priya Reddy",
                "phone": "9849098490",
                "email": "priya.reddy@gmail.com",
                "password": "password123",
                "role": "customer",
                "address": "Flat 302, Green Towers, Road No 36, Jubilee Hills, Hyderabad",
                "town": "Jubilee Hills, Hyderabad",
                "created_at": "2026-01-15T00:00:00Z"
            },
            "cust_3": {
                "id": "cust_3",
                "name": "Srinivas Rao",
                "phone": "9866011223",
                "email": "srinivas.rao@gmail.com",
                "password": "password123",
                "role": "customer",
                "address": "Door 12-4, 4th Line, Arundelpet, Guntur",
                "town": "Arundelpet, Guntur",
                "created_at": "2026-02-01T00:00:00Z"
            },
            "shop_owner_1": {
                "id": "shop_owner_1",
                "name": "K. Venkatesh Rao",
                "phone": "9848012345",
                "email": "venkat@srilakshmi.in",
                "password": "password123",
                "role": "shopkeeper",
                "shop_id": "shop_1",
                "address": "Main Road, Madhapur, Hyderabad",
                "town": "Madhapur, Hyderabad",
                "created_at": "2026-01-01T00:00:00Z"
            },
            "shop_owner_2": {
                "id": "shop_owner_2",
                "name": "Ramesh Patel",
                "phone": "9440156789",
                "email": "ramesh@balaji.in",
                "password": "password123",
                "role": "shopkeeper",
                "shop_id": "shop_2",
                "address": "Near Hanuman Temple, Jubilee Hills, Hyderabad",
                "town": "Jubilee Hills, Hyderabad",
                "created_at": "2026-02-01T00:00:00Z"
            },
            "shop_owner_3": {
                "id": "shop_owner_3",
                "name": "M. Satyanarayana",
                "phone": "9988223344",
                "email": "sairam@kirana.in",
                "password": "password123",
                "role": "shopkeeper",
                "shop_id": "shop_3",
                "address": "Beside Market Yard, Kothapet, Guntur",
                "town": "Guntur",
                "created_at": "2026-01-15T00:00:00Z"
            },
            "shop_owner_4": {
                "id": "shop_owner_4",
                "name": "Anand Kumar",
                "phone": "9877012345",
                "email": "anand@pending.in",
                "password": "password123",
                "role": "shopkeeper",
                "shop_id": "shop_4",
                "address": "Pillar 142, KPHB Colony, Kukatpally, Hyderabad",
                "town": "Hyderabad",
                "created_at": "2026-02-10T00:00:00Z"
            },
            "admin_1": {
                "id": "admin_1",
                "name": "Kirana Connect Admin",
                "phone": "9000000000",
                "email": "admin@kiranaconnect.in",
                "password": "admin123",
                "role": "admin",
                "address": "Kirana Connect Central HQ, Hyderabad",
                "town": "Hyderabad",
                "created_at": "2026-01-01T00:00:00Z"
            }
        }
        
        self.reset_tokens: Dict[str, dict] = {}
        self.categories: List[dict] = list(CATEGORIES)
        self.brands: Dict[str, dict] = {b["id"]: dict(b) for b in BRANDS}
        self.shops: Dict[str, dict] = {s["id"]: dict(s) for s in SHOPS_DATA}
        
        # Central Master Products and Variants
        self.master_products: Dict[str, dict] = {p["id"]: dict(p) for p in MASTER_PRODUCTS}
        self.product_variants: Dict[str, dict] = {v["id"]: dict(v) for v in PRODUCT_VARIANTS}
        
        # Shop Inventory: key = inv_id, value = dict
        self.shop_inventory: Dict[str, dict] = {}
        
        # Custom Product Requests submitted by shopkeepers for Admin review
        self.custom_product_requests: Dict[str, dict] = {}

        # Orders & Complaints
        self.orders: Dict[str, dict] = {}
        self.complaints: List[dict] = [
            {
                "id": "CMP-101",
                "order_id": "ORD-998",
                "customer_name": "Sita Devi",
                "customer_phone": "9123456780",
                "shop_name": "Balaji General Stores",
                "issue": "Broken packaging on sugar packet",
                "status": "Resolved",
                "created_at": "2026-11-10T11:00:00Z"
            }
        ]

        # Seed initial shop inventory idempotently
        self.seed_initial_inventory()

    @staticmethod
    def _normalize_shop_id(shop_id: str) -> str:
        s = (shop_id or "").strip().lower().replace('-', '_')
        if s.startswith("shop_0"):
            s = "shop_" + s[6:]
        return s

    def seed_initial_inventory(self):
        """Seed authentic shop-specific inventories with varying prices and stock."""
        # Map master products by category to easily distribute
        # Shop 1 (Sri Lakshmi Kirana Store) has extensive staples (~60 items)
        # Shop 2 (Balaji General Stores) has ~50 items with +5% price variance
        # Shop 3 (Sai Ram Kirana) has ~45 items with -2% discount variance
        
        all_mps = list(self.master_products.values())
        
        # Shop 1: Select 75 popular items from across all 22 categories
        shop1_mps = all_mps[:75]
        for mp in shop1_mps:
            vars_for_p = [v for v in self.product_variants.values() if v["master_product_id"] == mp["id"]]
            if not vars_for_p:
                continue
            # Select first 1 or 2 variants
            for var in vars_for_p[:2]:
                inv_id = f"inv_shop1_{var['id']}"
                self.shop_inventory[inv_id] = {
                    "id": inv_id,
                    "shop_id": "shop_1",
                    "master_product_id": mp["id"],
                    "variant_id": var["id"],
                    "price": float(var["default_price"]),
                    "mrp": float(var["mrp"]),
                    "stock_quantity": 80,
                    "is_available": True,
                    "discount_percent": 0.0,
                    "custom_image_url": None,
                    "created_at": "2026-01-10T00:00:00Z",
                    "updated_at": "2026-01-10T00:00:00Z"
                }

        # Shop 2: Select 65 items (with +5% higher price, some discount)
        shop2_mps = all_mps[10:75] + all_mps[100:115]
        for mp in shop2_mps:
            vars_for_p = [v for v in self.product_variants.values() if v["master_product_id"] == mp["id"]]
            if not vars_for_p:
                continue
            for var in vars_for_p[:1]:
                inv_id = f"inv_shop2_{var['id']}"
                price = round(var["default_price"] * 1.05, 1)
                self.shop_inventory[inv_id] = {
                    "id": inv_id,
                    "shop_id": "shop_2",
                    "master_product_id": mp["id"],
                    "variant_id": var["id"],
                    "price": price,
                    "mrp": float(var["mrp"]),
                    "stock_quantity": 45,
                    "is_available": True,
                    "discount_percent": 5.0,
                    "custom_image_url": None,
                    "created_at": "2026-01-12T00:00:00Z",
                    "updated_at": "2026-01-12T00:00:00Z"
                }

        # Shop 3: Select 55 items (lower prices, couple out of stock items)
        shop3_mps = all_mps[5:60]
        for idx, mp in enumerate(shop3_mps):
            vars_for_p = [v for v in self.product_variants.values() if v["master_product_id"] == mp["id"]]
            if not vars_for_p:
                continue
            for var in vars_for_p[:1]:
                inv_id = f"inv_shop3_{var['id']}"
                stock = 0 if idx % 8 == 0 else 30 # Demonstrates out-of-stock items
                price = round(var["default_price"] * 0.98, 1)
                self.shop_inventory[inv_id] = {
                    "id": inv_id,
                    "shop_id": "shop_3",
                    "master_product_id": mp["id"],
                    "variant_id": var["id"],
                    "price": price,
                    "mrp": float(var["mrp"]),
                    "stock_quantity": stock,
                    "is_available": (stock > 0),
                    "discount_percent": 8.0 if stock > 0 else 0.0,
                    "custom_image_url": None,
                    "created_at": "2026-01-15T00:00:00Z",
                    "updated_at": "2026-01-15T00:00:00Z"
                }

        # Seed sample initial custom product request
        self.custom_product_requests["cpr_1"] = {
            "id": "cpr_1",
            "shop_id": "shop_1",
            "product_name": "Apsara 0.7mm Lead Sticks",
            "category": "Stationery",
            "subcategory": "Pencils",
            "brand": "Apsara",
            "unit": "box",
            "suggested_price": 25.0,
            "notes": "Fast selling replacement lead box for clutch pencils.",
            "status": "pending",
            "created_at": "2026-11-12T10:00:00Z",
            "reviewed_at": None
        }

    # -------------------------------------------------------------
    # Master Catalogue Access
    # -------------------------------------------------------------
    def get_master_products(
        self,
        query: Optional[str] = None,
        category_id: Optional[str] = None,
        brand_id: Optional[str] = None,
        status: Optional[str] = "active",
        page: int = 1,
        limit: int = 50
    ) -> Dict[str, Any]:
        """Search and filter master products with pagination and variants."""
        items = list(self.master_products.values())
        
        if status:
            items = [p for p in items if p.get("status") == status]
            
        if category_id:
            items = [p for p in items if p.get("category_id") == category_id or p.get("category") == category_id]
            
        if brand_id:
            items = [p for p in items if p.get("brand_id") == brand_id or p.get("brand").lower() == brand_id.lower()]
            
        if query:
            q = query.strip().lower()
            def match(p):
                if q in p.get("name", "").lower(): return True
                if q in p.get("english_name", "").lower(): return True
                if p.get("name_te") and q in p["name_te"].lower(): return True
                if p.get("name_hi") and q in p["name_hi"].lower(): return True
                if q in p.get("category", "").lower(): return True
                if q in p.get("subcategory", "").lower(): return True
                if q in p.get("brand", "").lower(): return True
                for alias in p.get("search_aliases", []):
                    if q in alias.lower(): return True
                return False
            items = [p for p in items if match(p)]
            
        total = len(items)
        start = (page - 1) * limit
        end = start + limit
        paginated = items[start:end]
        
        # Attach variants to each product
        enriched = []
        for p in paginated:
            p_copy = dict(p)
            p_copy["variants"] = [
                v for v in self.product_variants.values() 
                if v.get("master_product_id") == p["id"]
            ]
            enriched.append(p_copy)
            
        return {
            "total": total,
            "page": page,
            "limit": limit,
            "products": enriched
        }

    def get_master_product(self, master_id: str) -> Optional[dict]:
        mp = self.master_products.get(master_id)
        if not mp:
            return None
        mp_copy = dict(mp)
        mp_copy["variants"] = [
            v for v in self.product_variants.values()
            if v.get("master_product_id") == master_id
        ]
        return mp_copy

    def create_master_product(self, product_data: dict) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        mp_id = f"mp_{len(self.master_products) + 1:03d}"
        
        cat_name = "Groceries"
        for c in self.categories:
            if c["id"] == product_data.get("category_id"):
                cat_name = c["name"]
                break
                
        brand_name = "Local / Unbranded"
        for b in self.brands.values():
            if b["id"] == product_data.get("brand_id"):
                brand_name = b["name"]
                break

        product = {
            "id": mp_id,
            "name": product_data["name"],
            "english_name": product_data.get("english_name") or product_data["name"],
            "category_id": product_data["category_id"],
            "category": cat_name,
            "subcategory": product_data.get("subcategory", "General"),
            "brand_id": product_data["brand_id"],
            "brand": brand_name,
            "description": product_data.get("description", ""),
            "image_url": product_data.get("image_url", "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60"),
            "name_te": product_data.get("name_te"),
            "name_hi": product_data.get("name_hi"),
            "search_aliases": product_data.get("search_aliases", []) + [product_data["name"].lower()],
            "status": "active",
            "created_at": now,
            "updated_at": now
        }
        self.master_products[mp_id] = product
        
        # Add variants if provided
        created_variants = []
        for v_idx, v_data in enumerate(product_data.get("variants", [])):
            v_id = f"var_{mp_id}_{v_idx+1}"
            v_record = {
                "id": v_id,
                "master_product_id": mp_id,
                "variant_name": v_data.get("variant_name", f"{v_data.get('quantity', 1)} {v_data.get('unit', 'unit')}"),
                "quantity": float(v_data.get("quantity", 1)),
                "unit": v_data.get("unit", "piece"),
                "package_type": v_data.get("package_type", "Pouch"),
                "mrp": float(v_data.get("mrp", 50.0)),
                "default_price": float(v_data.get("default_price", 45.0)),
                "sku": f"SKU-{mp_id.upper()}-{v_idx+1}",
                "barcode": v_data.get("barcode")
            }
            self.product_variants[v_id] = v_record
            created_variants.append(v_record)
            
        product["variants"] = created_variants
        return product

    def update_master_product(self, master_id: str, updates: dict) -> Optional[dict]:
        mp = self.master_products.get(master_id)
        if not mp:
            return None
        mp.update({k: v for k, v in updates.items() if v is not None})
        mp["updated_at"] = datetime.now(timezone.utc).isoformat()
        return self.get_master_product(master_id)

    def delete_master_product(self, master_id: str) -> bool:
        """Soft delete / archive master product to preserve order history."""
        mp = self.master_products.get(master_id)
        if not mp:
            return False
        mp["status"] = "archived"
        mp["updated_at"] = datetime.now(timezone.utc).isoformat()
        return True

    # -------------------------------------------------------------
    # Shop-Specific Inventory Operations
    # -------------------------------------------------------------
    def get_shop_inventory(self, shop_id: str, category: Optional[str] = None) -> List[dict]:
        """Fetch shop inventory enriched with master product and variant information."""
        norm_id = self._normalize_shop_id(shop_id)
        items = []
        for inv in self.shop_inventory.values():
            if self._normalize_shop_id(inv["shop_id"]) != norm_id:
                continue
            mp = self.master_products.get(inv["master_product_id"])
            if not mp:
                continue
            if mp.get("status") == "archived":
                continue
            if category and mp.get("category", "").lower() != category.lower():
                continue
                
            var = self.product_variants.get(inv["variant_id"]) or {}
            
            # Enriched payload
            item = {
                "id": inv["id"],
                "shop_id": inv["shop_id"],
                "master_product_id": inv["master_product_id"],
                "variant_id": inv["variant_id"],
                "product_name": mp["name"],
                "name": mp["name"], # Legacy compatibility
                "english_name": mp.get("english_name", mp["name"]),
                "name_te": mp.get("name_te"),
                "name_hi": mp.get("name_hi"),
                "category": mp.get("category", "Groceries"),
                "subcategory": mp.get("subcategory", ""),
                "brand": mp.get("brand", "Local"),
                "variant_name": var.get("variant_name", f"{var.get('quantity', 1)} {var.get('unit', '')}"),
                "unit": var.get("unit", "piece"),
                "quantity": var.get("quantity", 1),
                "package_type": var.get("package_type", "Pouch"),
                "price": inv["price"],
                "mrp": inv.get("mrp", var.get("mrp", round(inv["price"] * 1.15))),
                "stock_quantity": inv["stock_quantity"],
                "is_available": inv["is_available"] and (inv["stock_quantity"] > 0),
                "discount_percent": inv.get("discount_percent", 0.0),
                "image_url": inv.get("custom_image_url") or mp.get("image_url", ""),
                "search_aliases": mp.get("search_aliases", []),
                "tags": mp.get("search_aliases", []),
                "created_at": inv.get("created_at", ""),
                "updated_at": inv.get("updated_at", "")
            }
            items.append(item)
        return items

    def add_to_shop_inventory(
        self,
        shop_id: str,
        master_product_id: str,
        variant_id: str,
        price: float,
        stock_quantity: int,
        is_available: bool = True,
        discount_percent: float = 0.0,
        custom_image_url: Optional[str] = None
    ) -> dict:
        """Add product-variant to shop inventory. Prevents duplicate variants within same shop."""
        # Check duplicate
        for inv in self.shop_inventory.values():
            if inv["shop_id"] == shop_id and inv["variant_id"] == variant_id:
                # Update existing
                inv["price"] = price
                inv["stock_quantity"] = stock_quantity
                inv["is_available"] = is_available
                inv["discount_percent"] = discount_percent
                if custom_image_url:
                    inv["custom_image_url"] = custom_image_url
                inv["updated_at"] = datetime.now(timezone.utc).isoformat()
                return inv

        inv_id = f"inv_{shop_id}_{variant_id}"
        var = self.product_variants.get(variant_id) or {}
        mrp = var.get("mrp", round(price * 1.15, 1))

        now = datetime.now(timezone.utc).isoformat()
        new_inv = {
            "id": inv_id,
            "shop_id": shop_id,
            "master_product_id": master_product_id,
            "variant_id": variant_id,
            "price": price,
            "mrp": mrp,
            "stock_quantity": stock_quantity,
            "is_available": is_available,
            "discount_percent": discount_percent,
            "custom_image_url": custom_image_url,
            "created_at": now,
            "updated_at": now
        }
        self.shop_inventory[inv_id] = new_inv
        return new_inv

    def update_shop_inventory(self, inventory_id: str, updates: dict) -> Optional[dict]:
        inv = self.shop_inventory.get(inventory_id)
        if not inv:
            return None
        inv.update({k: v for k, v in updates.items() if v is not None})
        if "stock_quantity" in updates:
            if inv["stock_quantity"] <= 0:
                inv["is_available"] = False
        inv["updated_at"] = datetime.now(timezone.utc).isoformat()
        return inv

    def delete_from_shop_inventory(self, inventory_id: str) -> bool:
        """Remove product from shop inventory without deleting master product."""
        if inventory_id in self.shop_inventory:
            del self.shop_inventory[inventory_id]
            return True
        return False

    # -------------------------------------------------------------
    # Custom Product Submissions (Shopkeeper -> Admin Review)
    # -------------------------------------------------------------
    def create_custom_product_request(self, data: dict) -> dict:
        req_id = f"cpr_{len(self.custom_product_requests) + 1}"
        now = datetime.now(timezone.utc).isoformat()
        req = {
            "id": req_id,
            "shop_id": data["shop_id"],
            "product_name": data["product_name"],
            "category": data.get("category", "Other Daily Essentials"),
            "subcategory": data.get("subcategory"),
            "brand": data.get("brand", "Local / Unbranded"),
            "unit": data.get("unit", "piece"),
            "suggested_price": float(data.get("suggested_price", 0.0)),
            "notes": data.get("notes"),
            "status": "pending",
            "created_at": now,
            "reviewed_at": None
        }
        self.custom_product_requests[req_id] = req
        return req

    def get_custom_product_requests(self, status: Optional[str] = None) -> List[dict]:
        items = list(self.custom_product_requests.values())
        if status:
            items = [r for r in items if r["status"] == status]
        for r in items:
            shop = self.shops.get(r["shop_id"])
            r["shop_name"] = shop["name"] if shop else r["shop_id"]
        return items

    def update_custom_product_request(self, req_id: str, status: str) -> Optional[dict]:
        req = self.custom_product_requests.get(req_id)
        if not req:
            return None
        req["status"] = status
        req["reviewed_at"] = datetime.now(timezone.utc).isoformat()
        
        # If approved, automatically promote to a Master Product
        if status == "approved":
            # Find category id
            cat_id = "cat_essentials"
            for c in self.categories:
                if c["name"].lower() == req["category"].lower():
                    cat_id = c["id"]
                    break
            
            # Find brand id
            brand_id = "brand_local"
            for b in self.brands.values():
                if b["name"].lower() == (req.get("brand") or "").lower():
                    brand_id = b["id"]
                    break
                    
            mp_data = {
                "name": req["product_name"],
                "category_id": cat_id,
                "subcategory": req.get("subcategory") or "General",
                "brand_id": brand_id,
                "description": f"Approved custom product from {req['shop_id']}: {req.get('notes', '')}",
                "image_url": "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60",
                "variants": [
                    {
                        "variant_name": f"1 {req['unit']}",
                        "quantity": 1,
                        "unit": req["unit"],
                        "package_type": "Pouch",
                        "mrp": round(req["suggested_price"] * 1.15, 1),
                        "default_price": req["suggested_price"]
                    }
                ]
            }
            new_mp = self.create_master_product(mp_data)
            
            # Automatically add to the requesting shop's inventory!
            if new_mp.get("variants"):
                v = new_mp["variants"][0]
                self.add_to_shop_inventory(
                    shop_id=req["shop_id"],
                    master_product_id=new_mp["id"],
                    variant_id=v["id"],
                    price=req["suggested_price"],
                    stock_quantity=20,
                    is_available=True
                )
                
        return req

    # -------------------------------------------------------------
    # Bulk CSV Import & Validation
    # -------------------------------------------------------------
    def validate_and_import_csv(self, csv_content: str, commit: bool = False) -> Dict[str, Any]:
        """
        Validates CSV content.
        Required columns:
        product_name, category, subcategory, brand, description,
        english_name, telugu_name, hindi_name, variant_name, quantity, unit, image_url
        """
        reader = csv.DictReader(io.StringIO(csv_content))
        rows = list(reader)
        
        preview = []
        valid_count = 0
        invalid_count = 0
        duplicate_count = 0
        
        # Existing names index for duplicate detection
        existing_names = {p["name"].strip().lower() for p in self.master_products.values()}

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
                "errors": errors
            })

            if commit and is_valid and not is_dup:
                # Find or match category
                cat_id = "cat_essentials"
                for c in self.categories:
                    if c["name"].lower() == cat.lower():
                        cat_id = c["id"]
                        break
                        
                brand_id = "brand_local"
                for b in self.brands.values():
                    if b["name"].lower() == brand.lower():
                        brand_id = b["id"]
                        break
                        
                mp_data = {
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
                            "default_price": 45.0
                        }
                    ]
                }
                self.create_master_product(mp_data)
                existing_names.add(name.lower())

        return {
            "total_rows": len(rows),
            "valid_rows": valid_count,
            "invalid_rows": invalid_count,
            "duplicate_rows": duplicate_count,
            "preview": preview[:50] # Return top 50 preview rows
        }

    # -------------------------------------------------------------
    # Legacy Shop & Product Operations (Backward Compatible)
    # -------------------------------------------------------------
    def get_all_shops(self, town: Optional[str] = None) -> List[dict]:
        shops = list(self.shops.values())
        if town:
            shops = [s for s in shops if s["town"].lower() == town.lower()]
        for s in shops:
            s["product_count"] = sum(1 for inv in self.shop_inventory.values() if inv["shop_id"] == s["id"])
        return shops

    def get_shop(self, shop_id: str) -> Optional[dict]:
        norm_id = self._normalize_shop_id(shop_id)
        shop = self.shops.get(norm_id) or self.shops.get(shop_id)
        if shop:
            shop["product_count"] = sum(1 for inv in self.shop_inventory.values() if self._normalize_shop_id(inv["shop_id"]) == norm_id)
        return shop

    def get_products_by_shop(self, shop_id: str, category: Optional[str] = None) -> List[dict]:
        """Provides backward compatible product lists resolved from shop inventory."""
        return self.get_shop_inventory(shop_id, category)

    def get_product(self, product_id: str) -> Optional[dict]:
        """Check in shop_inventory first, then fallback to master product."""
        inv = self.shop_inventory.get(product_id)
        if inv:
            mp = self.master_products.get(inv["master_product_id"]) or {}
            var = self.product_variants.get(inv["variant_id"]) or {}
            return {
                "id": inv["id"],
                "shop_id": inv["shop_id"],
                "name": mp.get("name", "Product"),
                "category": mp.get("category", "Groceries"),
                "price": inv["price"],
                "mrp": inv.get("mrp", round(inv["price"] * 1.15, 1)),
                "unit": var.get("unit", "piece"),
                "stock_quantity": inv["stock_quantity"],
                "is_available": inv["is_available"] and (inv["stock_quantity"] > 0),
                "image_url": inv.get("custom_image_url") or mp.get("image_url", ""),
                "tags": mp.get("search_aliases", [])
            }
        return None

    def add_product(self, product_data: dict) -> dict:
        """Legacy helper: maps product add to master product and shop inventory."""
        shop_id = product_data.get("shop_id", "shop_1")
        name = product_data.get("name", "Custom Item")
        price = float(product_data.get("price", 50.0))
        unit = product_data.get("unit", "piece")
        stock = int(product_data.get("stock_quantity", 50))
        cat = product_data.get("category", "Other Daily Essentials")
        
        # Create a local master product
        mp = self.create_master_product({
            "name": name,
            "category_id": "cat_essentials",
            "subcategory": "General",
            "brand_id": "brand_local",
            "description": f"Shop custom product: {name}",
            "image_url": product_data.get("image_url", "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=60"),
            "variants": [
                {
                    "variant_name": f"1 {unit}",
                    "quantity": 1,
                    "unit": unit,
                    "package_type": "Pouch",
                    "mrp": round(price * 1.15, 1),
                    "default_price": price
                }
            ]
        })
        v = mp["variants"][0]
        inv = self.add_to_shop_inventory(
            shop_id=shop_id,
            master_product_id=mp["id"],
            variant_id=v["id"],
            price=price,
            stock_quantity=stock,
            is_available=product_data.get("is_available", True)
        )
        return self.get_product(inv["id"])

    def update_product(self, product_id: str, updates: dict) -> Optional[dict]:
        """Legacy helper: updates inventory price/stock/availability."""
        inv_updates = {}
        if "price" in updates: inv_updates["price"] = updates["price"]
        if "stock_quantity" in updates: inv_updates["stock_quantity"] = updates["stock_quantity"]
        if "is_available" in updates: inv_updates["is_available"] = updates["is_available"]
        if "discount_percent" in updates: inv_updates["discount_percent"] = updates["discount_percent"]
        if "image_url" in updates: inv_updates["custom_image_url"] = updates["image_url"]
        
        updated = self.update_shop_inventory(product_id, inv_updates)
        if updated:
            return self.get_product(product_id)
        return None

    def delete_product(self, product_id: str) -> bool:
        """Legacy helper: removes item from shop inventory."""
        return self.delete_from_shop_inventory(product_id)

    def create_order(self, order_data: dict) -> dict:
        order_num = len(self.orders) + 1001
        order_id = f"ORD-{order_num}"
        now = datetime.now(timezone.utc).isoformat()
        
        order_data["id"] = order_id
        order_data["status"] = "Order Placed"
        order_data["created_at"] = now
        order_data["updated_at"] = now
        order_data["payment_status"] = "Pending"
        order_data["rider_name"] = "Pending Assignment"
        order_data["rider_phone"] = ""
        
        # Deduct stock from shop_inventory
        for item in order_data.get("items", []):
            inv_id = item.get("product_id")
            if inv_id and inv_id in self.shop_inventory:
                inv = self.shop_inventory[inv_id]
                inv["stock_quantity"] = max(0, inv["stock_quantity"] - int(item.get("quantity", 1)))
                if inv["stock_quantity"] == 0:
                    inv["is_available"] = False
                    
        self.orders[order_id] = order_data
        return order_data

    def get_order(self, order_id: str) -> Optional[dict]:
        return self.orders.get(order_id)

    def update_order_status(self, order_id: str, new_status: str, note: Optional[str] = None) -> Optional[dict]:
        order = self.orders.get(order_id)
        if not order:
            return None
        order["status"] = new_status
        order["updated_at"] = datetime.now(timezone.utc).isoformat()
        if note:
            order["status_note"] = note
        return order

    def get_orders_by_shop(self, shop_id: str) -> List[dict]:
        return [o for o in self.orders.values() if o["shop_id"] == shop_id]

    def get_orders_by_customer(self, phone: str) -> List[dict]:
        return [o for o in self.orders.values() if o.get("customer_phone") == phone]

    def get_shopkeeper_metrics(self, shop_id: str) -> dict:
        invs = [inv for inv in self.shop_inventory.values() if inv["shop_id"] == shop_id]
        total_prods = len(invs)
        available_prods = sum(1 for inv in invs if inv.get("is_available") and inv.get("stock_quantity", 0) > 0)
        low_stock_prods = sum(1 for inv in invs if 0 < inv.get("stock_quantity", 0) <= 15)
        out_of_stock_prods = sum(1 for inv in invs if inv.get("stock_quantity", 0) == 0)

        shop_orders = [o for o in self.orders.values() if o["shop_id"] == shop_id]
        new_orders = sum(1 for o in shop_orders if o["status"] == "Order Placed")
        pending_orders = sum(1 for o in shop_orders if o["status"] in ["Shop Accepted", "Preparing Order", "Out for Delivery"])
        completed_orders = sum(1 for o in shop_orders if o["status"] == "Delivered")
        total_rev = sum(o["total"] for o in shop_orders if o["status"] != "Cancelled")

        return {
            "total_products": total_prods,
            "available_products": available_prods,
            "low_stock_products": low_stock_prods,
            "out_of_stock_products": out_of_stock_prods,
            "total_orders": len(shop_orders),
            "new_orders": new_orders,
            "pending_orders": pending_orders,
            "completed_orders": completed_orders,
            "total_revenue": round(total_rev, 2)
        }

    def register_shopkeeper_with_shop(self, reg_data: dict) -> dict:
        shop_id = f"shop_{len(self.shops) + 1}"
        user_id = f"user_{uuid.uuid4().hex[:8]}"
        now = datetime.now(timezone.utc).isoformat()

        new_user = {
            "id": user_id,
            "name": reg_data["owner_name"],
            "phone": reg_data["phone"],
            "email": reg_data.get("email"),
            "role": "shopkeeper",
            "password": reg_data["password"],
            "shop_id": shop_id,
            "address": reg_data["shop_address"],
            "town": reg_data.get("city", "Hyderabad"),
            "created_at": now
        }
        self.users[user_id] = new_user

        new_shop = {
            "id": shop_id,
            "name": reg_data["shop_name"],
            "owner_name": reg_data["owner_name"],
            "phone": reg_data["phone"],
            "address": reg_data["shop_address"],
            "town": reg_data.get("city", "Hyderabad"),
            "category": reg_data.get("shop_category", "Kirana & General Provisions"),
            "distance_km": 1.0,
            "is_open": False,
            "rating": 5.0,
            "total_reviews": 0,
            "image_url": "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=500&auto=format&fit=crop&q=60",
            "upi_id": f"{reg_data['shop_name'].lower().replace(' ', '')}@upi",
            "status": "pending",
            "created_at": now
        }
        self.shops[shop_id] = new_shop
        return {"user": new_user, "shop": new_shop}

    def update_shop_status(self, shop_id: str, new_status: str) -> Optional[dict]:
        shop = self.shops.get(shop_id)
        if not shop:
            return None
        shop["status"] = new_status
        return shop

# Global singleton DB
db = Database()
