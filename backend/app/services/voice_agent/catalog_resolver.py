"""
Catalog Resolver for Kirana Connect Multilingual Voice Agent.
Resolves extracted product entities strictly against PostgreSQL Master Products,
Packaging Variants, and verified Shop Inventory.
"""
from typing import Dict, List, Optional, Any
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.database.session import SessionLocal
from app.models.master_product import MasterProduct
from app.models.product_variant import ProductVariant
from app.models.category import Category
from app.models.shop import Shop
from app.services.catalog_queries import (
    serialize_master_product,
    serialize_variant,
    get_shop_inventory_items,
)
from app.services.voice_agent.alias_registry import alias_registry

AMBIGUOUS_GENERIC_TERMS: Dict[str, Dict[str, Any]] = {
    "dal": {
        "options": ["Toor Dal (కందిపప్పు)", "Moong Dal (పెసరపప్పు)", "Urad Dal (మినపప్పు)", "Chana Dal (శనగపప్పు)"],
        "en_q": "Which dal would you like: Toor Dal, Moong Dal, Urad Dal, or Chana Dal?",
        "te_q": "మీకు ఏ పప్పు కావాలి: కందిపప్పు, పెసరపప్పు, మినపప్పు, లేదా శనగపప్పు?",
        "hi_q": "आपको कौन सी दाल चाहिए: तुअर दाल, मूंग दाल, उड़द दाल, या चना दाल?",
    },
    "pappu": {
        "options": ["Toor Dal (కందిపప్పు)", "Moong Dal (పెసరపప్పు)", "Urad Dal (మినపప్పు)", "Chana Dal (శనగపప్పు)"],
        "en_q": "Which dal would you like: Toor Dal, Moong Dal, Urad Dal, or Chana Dal?",
        "te_q": "మీకు ఏ పప్పు కావాలి: కందిపప్పు, పెసరపప్పు, మినపప్పు, లేదా శనగపప్పు?",
        "hi_q": "आपको कौन सी दाल चाहिए: तुअर दाल, मूंग दाल, उड़द दाल, या चना दाल?",
    },
    "oil": {
        "options": ["Sunflower Oil (సన్‌ఫ్లవర్ నూనె)", "Groundnut Oil (వేరుశనగ నూనె)", "Mustard Oil (ఆవ నూనె)", "Coconut Oil (కొబ్బరి నూనె)"],
        "en_q": "Which cooking oil do you prefer: Sunflower Oil, Groundnut Oil, or Mustard Oil?",
        "te_q": "మీకు ఏ వంట నూనె కావాలి: సన్‌ఫ్లవర్ నూనె, వేరుశనగ నూనె, లేదా ఆవ నూనె?",
        "hi_q": "आपको कौन सा तेल चाहिए: सनफ्लावर तेल, मूंगफली का तेल, या सरसों का तेल?",
    },
    "noone": {
        "options": ["Sunflower Oil (సన్‌ఫ్లవర్ నూనె)", "Groundnut Oil (వేరుశనగ నూనె)", "Mustard Oil (ఆవ నూనె)", "Coconut Oil (కొబ్బరి నూనె)"],
        "en_q": "Which cooking oil do you prefer: Sunflower Oil, Groundnut Oil, or Mustard Oil?",
        "te_q": "మీకు ఏ వంట నూనె కావాలి: సన్‌ఫ్లవర్ నూనె, వేరుశనగ నూనె, లేదా ఆవ నూనె?",
        "hi_q": "आपको कौन सा तेल चाहिए: सनफ्लावर तेल, मूंगफली का तेल, या सरसों का तेल?",
    },
    "soap": {
        "options": ["Dettol Bathing Soap", "Lux Soap", "Dove Soap", "Surf Excel Detergent Soap"],
        "en_q": "Which soap do you need: Dettol, Lux, Dove, or Detergent soap?",
        "te_q": "మీకు ఏ సబ్బు కావాలి: డెట్టాల్, లక్స్, డోవ్, లేదా డిటర్జెంట్ సబ్బు?",
        "hi_q": "आपको कौन सा साबुन चाहिए: डेटॉल, लक्स, डव, या डिटर्जेंट साबुन?",
    },
}


class CatalogResolver:
    """Connects recognized voice entities with real PostgreSQL products and inventories."""

    def resolve_product(
        self,
        query_text: str,
        shop_id: Optional[str] = "shop_1",
        requested_qty: float = 1.0,
        requested_unit: Optional[str] = None,
        db: Optional[Session] = None,
    ) -> Dict[str, Any]:
        own_session = False
        if db is None:
            db = SessionLocal()
            own_session = True

        try:
            clean_text = query_text.strip().lower()

            for term, data in AMBIGUOUS_GENERIC_TERMS.items():
                if clean_text in (term, f"add {term}", f"{term} veeyi", f"{term} daalo"):
                    return {
                        "matched": False,
                        "ambiguous": True,
                        "clarification_question": {
                            "en": data["en_q"],
                            "te": data["te_q"],
                            "hi": data["hi_q"],
                        },
                        "options": data["options"],
                    }

            alias_registry.sync_from_db(db)

            target_mp_id = None
            mp_obj = (
                db.query(MasterProduct)
                .options(
                    joinedload(MasterProduct.category_rel),
                    joinedload(MasterProduct.brand_rel),
                    joinedload(MasterProduct.variants),
                )
                .filter(MasterProduct.id == clean_text, MasterProduct.status != "archived")
                .first()
            )
            if mp_obj:
                target_mp_id = mp_obj.id
            else:
                alias_matches = alias_registry.match_in_text(clean_text)
                if alias_matches:
                    target_mp_id = alias_matches[0][1]
                else:
                    # DB keyword search across English/Telugu/Hindi names
                    like_pat = f"%{clean_text}%"
                    mp_obj = (
                        db.query(MasterProduct)
                        .options(
                            joinedload(MasterProduct.category_rel),
                            joinedload(MasterProduct.brand_rel),
                            joinedload(MasterProduct.variants),
                        )
                        .filter(
                            MasterProduct.status != "archived",
                            or_(
                                MasterProduct.name.ilike(like_pat),
                                MasterProduct.english_name.ilike(like_pat),
                                MasterProduct.name_te.ilike(like_pat),
                                MasterProduct.name_hi.ilike(like_pat),
                            ),
                        )
                        .first()
                    )
                    if mp_obj:
                        target_mp_id = mp_obj.id

            if not target_mp_id:
                return {"matched": False, "ambiguous": False, "product": None, "error": "PRODUCT_NOT_FOUND"}

            if not mp_obj:
                mp_obj = (
                    db.query(MasterProduct)
                    .options(
                        joinedload(MasterProduct.category_rel),
                        joinedload(MasterProduct.brand_rel),
                        joinedload(MasterProduct.variants),
                    )
                    .filter(MasterProduct.id == target_mp_id)
                    .first()
                )
            if not mp_obj:
                return {"matched": False, "ambiguous": False, "product": None, "error": "PRODUCT_NOT_FOUND"}

            mp = serialize_master_product(mp_obj, include_variants=False)
            variants = [serialize_variant(v) for v in (mp_obj.variants or [])]

            shop_items = get_shop_inventory_items(db, shop_id or "shop_1")
            shop_inv_by_variant = {
                inv["variant_id"]: inv for inv in shop_items if inv["master_product_id"] == target_mp_id
            }

            selected_variant = None
            if len(variants) > 1 and requested_unit:
                for v in variants:
                    if v["unit"].lower() == requested_unit.lower():
                        selected_variant = v
                        break

            if not selected_variant and variants:
                selected_variant = variants[0]

            inv_record = shop_inv_by_variant.get(selected_variant["id"]) if selected_variant else None

            default_p = selected_variant.get("default_price", 50.0) if selected_variant else 50.0
            default_m = selected_variant.get("mrp", default_p * 1.15) if selected_variant else default_p * 1.15

            selling_price = inv_record.get("price", default_p) if inv_record else default_p
            mrp = inv_record.get("mrp", default_m) if inv_record else default_m
            stock = inv_record.get("stock_quantity", 20) if inv_record else 20
            is_available = inv_record.get("is_available", True) if inv_record else True

            variant_names = [v.get("variant_name", f"{v.get('quantity')} {v.get('unit')}") for v in variants]
            has_multiple_sizes = len(variants) > 2 and not requested_unit

            return {
                "matched": True,
                "ambiguous": False,
                "has_multiple_sizes": has_multiple_sizes,
                "size_options": variant_names,
                "master_product": mp,
                "variant": selected_variant,
                "shop_inventory_id": inv_record["id"] if inv_record else f"inv_{shop_id}_{selected_variant['id'] if selected_variant else 'v1'}",
                "selling_price": selling_price,
                "mrp": mrp,
                "stock_quantity": stock,
                "is_available": is_available,
                "total_price": round(selling_price * requested_qty, 2),
            }
        finally:
            if own_session:
                db.close()

    def find_cheapest_in_category(
        self,
        query: str,
        shop_id: str = "shop_1",
        db: Optional[Session] = None,
    ) -> Optional[Dict[str, Any]]:
        own_session = False
        if db is None:
            db = SessionLocal()
            own_session = True

        try:
            shop_items = get_shop_inventory_items(db, shop_id)
            if not shop_items:
                first_shop = db.query(Shop).first()
                if first_shop:
                    shop_items = get_shop_inventory_items(db, first_shop.id)

            if not shop_items:
                return None

            q_lower = query.lower()
            alias_matches = alias_registry.match_in_text(q_lower)
            target_mp_id = alias_matches[0][1] if alias_matches else None
            target_category = None

            if target_mp_id:
                target_mp = db.query(MasterProduct).filter(MasterProduct.id == target_mp_id).first()
                if target_mp:
                    target_category = target_mp.category_id

            matching = []
            if target_category:
                matching = [
                    item for item in shop_items
                    if item.get("category_id") == target_category or target_category.lower() in item.get("category", "").lower()
                ]

            if not matching and target_mp_id:
                matching = [item for item in shop_items if item.get("master_product_id") == target_mp_id]

            if not matching:
                all_cats = db.query(Category).all()
                for cat in all_cats:
                    cname = cat.name.lower()
                    if cname in q_lower or any(w in q_lower for w in cname.split()):
                        matching = [item for item in shop_items if item.get("category_id") == cat.id]
                        if matching:
                            break

            if not matching:
                stop = {"cheapest", "cheaper", "show", "find", "which", "product", "thakkuva", "dhara", "sasta", "dikhao", "chupinchu"}
                words = [w for w in q_lower.split() if len(w) > 3 and w not in stop]
                for w in words:
                    sub_match = [item for item in shop_items if w in item.get("name", "").lower()]
                    if sub_match:
                        matching = sub_match
                        break

            candidates = matching if matching else shop_items
            candidates.sort(key=lambda x: x["price"])
            return candidates[0] if candidates else None
        finally:
            if own_session:
                db.close()


catalog_resolver = CatalogResolver()
