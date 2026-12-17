"""
Catalog Matcher & Disambiguation Service backed by PostgreSQL (SQLAlchemy).
Resolves spoken grocery phrases across Telugu, Hindi, and English to verified database items.
Enforces that AI never invents prices or stock.
"""
from typing import List, Tuple
import re
from sqlalchemy.orm import Session

from app.schemas.voice import MatchedCatalogItem, AmbiguousMatch, VoiceExtractedItem
from app.services.catalog_queries import get_shop_inventory_items

SYNONYMS = {
    "rice": ["బియ్యం", "చావల్", "chawal", "biyyam", "rice", "బాస్మతి", "మసూరి"],
    "oil": ["నూనె", "తేల్", "tel", "noone", "oil", "sunflower", "groundnut"],
    "sugar": ["పంచదార", "చక్కెర", "శక్కర్", "chini", "shakkar", "sugar", "panchadara"],
    "dal": ["పప్పు", "దాల్", "pappu", "dal", "daal", "toor", "kandi", "moong", "urad", "minapa"],
    "ghee": ["నెయ్యి", "ఘీ", "ghee", "neyyi"],
    "flour": ["పిండి", "ఆటా", "pindi", "atta", "wheat", "godhuma"],
    "milk": ["పాలు", "దూద్", "paalu", "milk", "doodh"],
    "salt": ["ఉప్పు", "నమక్", "uppu", "salt", "namak"],
    "chilli": ["కారం", "మిర్చి", "karam", "mirchi", "chilli"],
    "turmeric": ["పసుపు", "హల్దీ", "pasupu", "turmeric", "haldi"],
    "tea": ["టీ", "ఛాయ్", "tea", "chai"],
    "coffee": ["కాఫీ", "కాఫీ పొడి", "coffee"],
    "biscuit": ["బిస్కెట్", "బిస్కెట్లు", "biscuit", "parle"],
    "soap": ["సబ్బు", "సాబున్", "soap", "sabbu", "rin"],
}


def normalize_text(text: str) -> str:
    return re.sub(r"[^\w\s]", " ", text.lower()).strip()


def match_extracted_items_to_catalog(
    db: Session,
    shop_id: str,
    extracted_items: List[VoiceExtractedItem],
) -> Tuple[List[MatchedCatalogItem], List[AmbiguousMatch], List[str]]:
    catalog = get_shop_inventory_items(db, shop_id)
    matched: List[MatchedCatalogItem] = []
    ambiguous: List[AmbiguousMatch] = []
    unmatched: List[str] = []

    for item in extracted_items:
        raw_name = item.product_name.strip()
        norm_name = normalize_text(raw_name)

        candidates: List[Tuple[dict, float]] = []

        for prod in catalog:
            score = 0.0
            prod_name_lower = prod["name"].lower()
            prod_name_te = (prod.get("name_te") or "").lower()
            prod_name_hi = (prod.get("name_hi") or "").lower()
            prod_tags = [t.lower() for t in prod.get("tags", [])]

            if norm_name in prod_name_lower or norm_name in prod_name_te or norm_name in prod_name_hi:
                score += 0.8

            for tag in prod_tags:
                if norm_name == tag or tag in norm_name:
                    score += 0.5
                elif any(
                    (re.search(r"\b" + re.escape(word) + r"\b", tag) if word.isascii() else (word in tag))
                    for word in norm_name.split() if len(word) >= 2
                ):
                    score += 0.3

            for _, syn_words in SYNONYMS.items():
                if any(
                    (re.search(r"\b" + re.escape(sw) + r"\b", norm_name) if sw.isascii() else (sw in norm_name))
                    for sw in syn_words
                ):
                    if any(
                        (re.search(r"\b" + re.escape(sw) + r"\b", prod_name_lower) if sw.isascii() else (sw in prod_name_lower))
                        or any((re.search(r"\b" + re.escape(sw) + r"\b", t) if sw.isascii() else (sw in t)) for t in prod_tags)
                        or sw in prod_name_te
                        for sw in syn_words
                    ):
                        score += 0.6

            if score > 0.4:
                candidates.append((prod, min(1.0, score)))

        candidates.sort(key=lambda x: x[1], reverse=True)

        if not candidates:
            unmatched.append(raw_name)
        elif len(candidates) > 1 and (candidates[0][1] - candidates[1][1] < 0.15) and "rice" in norm_name:
            top_options = [
                {
                    "id": c[0]["id"],
                    "name": c[0]["name"],
                    "price": c[0]["price"],
                    "unit": c[0]["unit"],
                }
                for c in candidates[:3]
            ]
            ambiguous.append(
                AmbiguousMatch(
                    query_name=raw_name,
                    options=top_options,
                    message=f"We found {len(top_options)} varieties of {raw_name}. Which one would you prefer?",
                )
            )
            best_prod, conf = candidates[0]
            qty = item.quantity if item.quantity > 0 else 1.0
            matched.append(
                MatchedCatalogItem(
                    product_id=best_prod["id"],
                    product_name=best_prod["name"],
                    price=best_prod["price"],
                    unit=best_prod["unit"],
                    requested_quantity=qty,
                    item_total=round(best_prod["price"] * qty, 2),
                    in_stock=best_prod["is_available"] and best_prod["stock_quantity"] >= qty,
                    stock_available=best_prod["stock_quantity"],
                    confidence=round(conf, 2),
                )
            )
        else:
            best_prod, conf = candidates[0]
            qty = item.quantity if item.quantity > 0 else 1.0
            matched.append(
                MatchedCatalogItem(
                    product_id=best_prod["id"],
                    product_name=best_prod["name"],
                    price=best_prod["price"],
                    unit=best_prod["unit"],
                    requested_quantity=qty,
                    item_total=round(best_prod["price"] * qty, 2),
                    in_stock=best_prod["is_available"] and best_prod["stock_quantity"] >= qty,
                    stock_available=best_prod["stock_quantity"],
                    confidence=round(conf, 2),
                )
            )

    return matched, ambiguous, unmatched
