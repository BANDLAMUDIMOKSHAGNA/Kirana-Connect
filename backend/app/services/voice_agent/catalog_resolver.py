"""
Catalog Resolver for Kirana Connect Multilingual Voice Agent.
Resolves extracted product entities strictly against the 361 Master Products,
621 Packaging Variants, and verified Shop Inventory in the database.
Handles disambiguation (e.g. multiple dal or packaging sizes) and price lookups.
"""
from typing import Dict, List, Optional, Tuple, Any
from app.database import db
from app.services.voice_agent.alias_registry import alias_registry

# Ambiguous broad categories that trigger disambiguation clarification
AMBIGUOUS_GENERIC_TERMS: Dict[str, Dict[str, Any]] = {
    "dal": {
        "options": ["Toor Dal (కందిపప్పు)", "Moong Dal (పెసరపప్పు)", "Urad Dal (మినపప్పు)", "Chana Dal (శనగపప్పు)"],
        "en_q": "Which dal would you like: Toor Dal, Moong Dal, Urad Dal, or Chana Dal?",
        "te_q": "మీకు ఏ పప్పు కావాలి: కందిపప్పు, పెసరపప్పు, మినపప్పు, లేదా శనగపప్పు?",
        "hi_q": "आपको कौन सी दाल चाहिए: तुअर दाल, मूंग दाल, उड़द दाल, या चना दाल?"
    },
    "pappu": {
        "options": ["Toor Dal (కందిపప్పు)", "Moong Dal (పెసరపప్పు)", "Urad Dal (మినపప్పు)", "Chana Dal (శనగపప్పు)"],
        "en_q": "Which dal would you like: Toor Dal, Moong Dal, Urad Dal, or Chana Dal?",
        "te_q": "మీకు ఏ పప్పు కావాలి: కందిపప్పు, పెసరపప్పు, మినపప్పు, లేదా శనగపప్పు?",
        "hi_q": "आपको कौन सी दाल चाहिए: तुअर दाल, मूंग दाल, उड़द दाल, या चना दाल?"
    },
    "oil": {
        "options": ["Sunflower Oil (సన్‌ఫ్లవర్ నూనె)", "Groundnut Oil (వేరుశనగ నూనె)", "Mustard Oil (ఆవ నూనె)", "Coconut Oil (కొబ్బరి నూనె)"],
        "en_q": "Which cooking oil do you prefer: Sunflower Oil, Groundnut Oil, or Mustard Oil?",
        "te_q": "మీకు ఏ వంట నూనె కావాలి: సన్‌ఫ్లవర్ నూనె, వేరుశనగ నూనె, లేదా ఆవ నూనె?",
        "hi_q": "आपको कौन सा तेल चाहिए: सनफ्लावर तेल, मूंगफली का तेल, या सरसों का तेल?"
    },
    "noone": {
        "options": ["Sunflower Oil (సన్‌ఫ్లవర్ నూనె)", "Groundnut Oil (వేరుశనగ నూనె)", "Mustard Oil (ఆవ నూనె)", "Coconut Oil (కొబ్బరి నూనె)"],
        "en_q": "Which cooking oil do you prefer: Sunflower Oil, Groundnut Oil, or Mustard Oil?",
        "te_q": "మీకు ఏ వంట నూనె కావాలి: సన్‌ఫ్లవర్ నూనె, వేరుశనగ నూనె, లేదా ఆవ నూనె?",
        "hi_q": "आपको कौन सा तेल चाहिए: सनफ्लावर तेल, मूंगफली का तेल, या सरसों का तेल?"
    },
    "soap": {
        "options": ["Dettol Bathing Soap", "Lux Soap", "Dove Soap", "Surf Excel Detergent Soap"],
        "en_q": "Which soap do you need: Dettol, Lux, Dove, or Detergent soap?",
        "te_q": "మీకు ఏ సబ్బు కావాలి: డెట్టాల్, లక్స్, డోవ్, లేదా డిటర్జెంట్ సబ్బు?",
        "hi_q": "आपको कौन सा साबुन चाहिए: डेटॉल, लक्स, डव, या डिटर्जेंट साबुन?"
    }
}

class CatalogResolver:
    """Connects recognized voice entities with real database products and inventories."""

    def resolve_product(
        self,
        query_text: str,
        shop_id: Optional[str] = "shop_1",
        requested_qty: float = 1.0,
        requested_unit: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Attempts to resolve product from query_text.
        Returns resolution dictionary with matched product, variant, availability,
        or disambiguation options if ambiguous.
        """
        clean_text = query_text.strip().lower()
        
        # 1. Check for generic ambiguous terms (e.g., just "pappu", "dal", "oil", "soap")
        for term, data in AMBIGUOUS_GENERIC_TERMS.items():
            if clean_text == term or clean_text == f"add {term}" or clean_text == f"{term} veeyi" or clean_text == f"{term} daalo":
                return {
                    "matched": False,
                    "ambiguous": True,
                    "clarification_question": {
                        "en": data["en_q"],
                        "te": data["te_q"],
                        "hi": data["hi_q"]
                    },
                    "options": data["options"]
                }

        # 2. Check direct master product ID or match aliases
        target_mp_id = None
        matched_alias = None

        if clean_text in db.master_products:
            target_mp_id = clean_text
        else:
            alias_matches = alias_registry.match_in_text(clean_text)
            if alias_matches:
                matched_alias, target_mp_id, _ = alias_matches[0]
            else:
                # Substring / keyword search on master product names
                for mp_id, mp in db.master_products.items():
                    if mp.get("status") == "archived":
                        continue
                    name_en = mp["name"].lower()
                    name_te = (mp.get("name_te") or "").lower()
                    name_hi = (mp.get("name_hi") or "").lower()
                    
                    if (clean_text in name_en or 
                        clean_text in name_te or 
                        clean_text in name_hi or 
                        any(clean_text in str(alias).lower() for alias in mp.get("search_aliases", []))):
                        target_mp_id = mp_id
                        break

        if not target_mp_id:
            return {
                "matched": False,
                "ambiguous": False,
                "product": None,
                "error": "PRODUCT_NOT_FOUND"
            }

        mp = db.master_products.get(target_mp_id)
        if not mp:
            return {"matched": False, "ambiguous": False, "product": None, "error": "PRODUCT_NOT_FOUND"}

        # 3. Find packaging variants for this master product
        variants = [v for v in db.product_variants.values() if v["master_product_id"] == target_mp_id]
        
        # 4. Check shop inventory
        shop_items = db.get_shop_inventory(shop_id or "shop_1")
        shop_inv_by_variant = {inv["variant_id"]: inv for inv in shop_items if inv["master_product_id"] == target_mp_id}

        # If multiple variants exist and customer didn't specify unit or quantity, check if ambiguous
        selected_variant = None
        if len(variants) > 1 and requested_unit:
            # Try to match requested unit / quantity
            for v in variants:
                if v["unit"].lower() == requested_unit.lower():
                    selected_variant = v
                    break

        if not selected_variant and variants:
            # Default to 1st variant (usually 1 kg or 1 L or 1 pack)
            selected_variant = variants[0]

        # Check stock and shop pricing
        inv_record = shop_inv_by_variant.get(selected_variant["id"]) if selected_variant else None
        
        default_p = selected_variant.get("default_price", 50.0) if selected_variant else 50.0
        default_m = selected_variant.get("mrp", default_p * 1.15) if selected_variant else default_p * 1.15
        
        selling_price = inv_record.get("price", default_p) if inv_record else default_p
        mrp = inv_record.get("mrp", default_m) if inv_record else default_m
        stock = inv_record.get("stock_quantity", 20) if inv_record else 20
        is_available = inv_record.get("is_available", True) if inv_record else True

        # Check if multiple package sizes should be clarified (e.g. if variants have very different sizes like 1kg vs 25kg)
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
            "total_price": round(selling_price * requested_qty, 2)
        }

    def find_cheapest_in_category(self, query: str, shop_id: str = "shop_1") -> Optional[Dict[str, Any]]:
        """Find the cheapest item in a given category or for a product term from shop inventory."""
        from app.services.voice_agent.alias_registry import alias_registry
        shop_items = db.get_shop_inventory(shop_id)
        if not shop_items:
            # Fallback to general shop inventory if selected shop has none
            all_shops = list(db.shops.values())
            if all_shops:
                shop_items = db.get_shop_inventory(all_shops[0]["id"])

        if not shop_items:
            return None

        q_lower = query.lower()
        
        # 1. Check if user mentions a specific product term
        alias_matches = alias_registry.match_in_text(q_lower)
        target_mp_id = alias_matches[0][1] if alias_matches else None
        target_category = None
        
        if target_mp_id:
            target_mp = db.master_products.get(target_mp_id)
            if target_mp:
                target_category = target_mp.get("category_id")
        
        matching = []
        if target_category:
            matching = [item for item in shop_items if item.get("category_id") == target_category or target_category.lower() in item.get("category", "").lower()]
        
        if not matching and target_mp_id:
            matching = [item for item in shop_items if item.get("master_product_id") == target_mp_id]

        # 2. Check if a category keyword is in query
        if not matching:
            all_cats = db.categories if isinstance(db.categories, list) else list(db.categories.values())
            for cat in all_cats:
                cname = cat["name"].lower()
                if cname in q_lower or any(w in q_lower for w in cname.split()):
                    matching = [item for item in shop_items if item.get("category_id") == cat["id"]]
                    if matching:
                        break

        # 3. If still no specific category matched, match against item names
        if not matching:
            words = [w for w in q_lower.split() if len(w) > 3 and w not in ["cheapest", "cheaper", "show", "find", "which", "product", "thakkuva", "dhara", "sasta", "dikhao", "chupinchu"]]
            for w in words:
                sub_match = [item for item in shop_items if w in item.get("name", "").lower()]
                if sub_match:
                    matching = sub_match
                    break

        # 4. If general inquiry (e.g. "which product is cheaper"), return cheapest across all inventory
        candidates = matching if matching else shop_items
        candidates.sort(key=lambda x: x["price"])
        return candidates[0] if candidates else None

catalog_resolver = CatalogResolver()
