"""
Central Intent Classifier and Command Intelligence for Kirana Connect Voice Agent.
Converts customer speech into structured intents with entities, confidence,
strict action schemas, compound command orchestration, and multilingual conversational responses.
"""
import re
from typing import Dict, List, Optional, Any, Tuple
from app.services.voice_agent.schemas import (
    ClientVoiceContext,
    VoiceAgentResponse,
    VoiceActionPayload
)
from app.services.voice_agent.normalizer import (
    detect_language,
    normalize_text,
    extract_quantity_and_unit,
    extract_price_filter
)
from app.services.voice_agent.catalog_resolver import catalog_resolver
from app.services.voice_agent.alias_registry import alias_registry
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload
from app.database.session import SessionLocal
from app.models.shop import Shop
from app.models.brand import Brand
from app.models.master_product import MasterProduct
from app.services.catalog_queries import find_shop_by_any_id, serialize_shop, serialize_master_product, serialize_variant


def _load_shops(db: Session) -> List[Dict[str, Any]]:
    return [serialize_shop(s) for s in db.query(Shop).order_by(Shop.id).all()]


def _load_shop(db: Session, shop_id: str) -> Optional[Dict[str, Any]]:
    s = find_shop_by_any_id(db, shop_id)
    return serialize_shop(s) if s else None


def _load_mp_by_id_or_name(db: Session, identifier: str) -> Optional[Dict[str, Any]]:
    mp = (
        db.query(MasterProduct)
        .options(
            joinedload(MasterProduct.category_rel),
            joinedload(MasterProduct.brand_rel),
            joinedload(MasterProduct.variants),
        )
        .filter(
            or_(
                MasterProduct.id == identifier,
                MasterProduct.name.ilike(identifier),
            )
        )
        .first()
    )
    if not mp:
        like_pat = f"%{identifier}%"
        mp = (
            db.query(MasterProduct)
            .options(
                joinedload(MasterProduct.category_rel),
                joinedload(MasterProduct.brand_rel),
                joinedload(MasterProduct.variants),
            )
            .filter(MasterProduct.name.ilike(like_pat))
            .first()
        )
    return serialize_master_product(mp) if mp else None

MASTER_CATEGORIES = [
    ("Rice and Rice Products", ["rice products", "rice varieties"]),
    ("Dals and Pulses", ["dals and pulses", "pulses", "పప్పులు", "దాల్స్", "दालें", "दलहन"]),
    ("Atta and Flours", ["atta and flours", "flours", "flour varieties", "పిండి రకాలు"]),
    ("Edible Oils", ["cooking oil", "cooking oils", "edible oil", "edible oils", "వంట నూనె", "వంట నూనెలు", "खाने का तेल", "खाद्य तेल"]),
    ("Spices and Masalas", ["spices and masalas", "all spices", "మసాలాలు", "मसाले"]),
    ("Sugar, Salt and Sweeteners", ["sugar and salt", "sweeteners"]),
    ("Dairy and Milk Products", ["dairy", "dairy products", "milk products", "డైరీ ఉత్పత్తులు", "పాల ఉత్పత్తులు", "डेयरी उत्पाद", "दूध के सामान"]),
    ("Fruits", ["all fruits", "fruits", "fresh fruits", "పండ్లు", "ఫలాలు", "फल", "ताजे फल"]),
    ("Vegetables", ["all vegetables", "vegetables", "fresh vegetables", "కూరగాయలు", "తాజా కూరగాయలు", "సబ్జీలు", "सब्जियां", "सब्जी"]),
    ("Biscuits and Snacks", ["biscuits and snacks", "evening snacks", "snacks", "స్నాక్స్ అండ్ బిస్కెట్లు", "స్నాక్స్", "స్నాక్", "स्नैक्स", "नाश्ता"]),
    ("Chocolates and Confectionery", ["chocolates", "chocolates and confectionery", "మిఠాయిలు", "చॉकलेट"]),
    ("Tea, Coffee and Beverages", ["beverages", "drinks", "tea and coffee", "టీ మరియు కాఫీ", "पेय पदार्थ"]),
    ("Breakfast and Bakery Products", ["breakfast", "bakery", "breakfast items", "బ్రేక్‌ఫాస్ట్", "టిఫిన్"]),
    ("Personal Care", ["personal care", "bath essentials", "పర్సనల్ కేర్"]),
    ("Household Cleaning", ["cleaning", "household cleaning", "cleaning products", "క్లీనింగ్ సామాన్లు"]),
    ("Kitchen Essentials", ["kitchen essentials", "కిచెన్ సామాన్లు"]),
    ("Baby Care", ["baby care", "శిశు సంరక్షణ"]),
    ("Dry Fruits and Nuts", ["dry fruits", "dry fruits and nuts", "డ్రై ఫ్రూట్స్"]),
    ("Frozen and Ready-to-Cook Products", ["frozen foods", "ready to cook"]),
    ("Pooja Essentials", ["pooja essentials", "పూజా సామాగ్రి"]),
    ("Stationery", ["stationery", "స్టేషనరీ"]),
    ("Other Daily Essentials", ["daily essentials", "other essentials"])
]

AFFIRMATIVE_TERMS = {
    "yes", "yeah", "yep", "sure", "confirm", "proceed", "place it", "avunu", "sare", "cheyyi", "pettandi", "haan", "theek hai", "kar do", "kijiye",
    "go ahead", "confirm order", "place order", "yes proceed", "yes confirm", "confirm purchase",
    "అవును", "సరే", "చెయ్యి", "పెట్టండి", "హా", "ఖచ్చితంగా", "ఆర్డర్ పెట్టు",
    "हाँ", "हाँ जी", "ठीक है", "कर दो", "कन्फर्म", "अवश्य", "ऑर्डर कर दो"
}
NEGATIVE_TERMS = {
    "no", "nope", "cancel", "stop", "vaddu", "oddu", "aagu", "nahi", "mat karo", "roko",
    "cancel order", "cancel my order", "stop checkout", "go back to shopping",
    "వద్దు", "ఆగు", "రద్దు", "క్యాన్సల్", "వద్దు వద్దు", "ఆర్డర్ రద్దు చేయి",
    "नहीं", "मत करो", "रोको", "कैंसिल", "रद्द करो", "ऑर्डर कैंसिल करो"
}

MULTILINGUAL_SHOPS = [
    ("shop_1", ["lakshmi", "sri lakshmi", "లక్ష్మి", "లక్ష్మీ", "लक्ष्मी"]),
    ("shop_2", ["balaji", "బాలాజీ", "बालाजी"]),
    ("shop_3", ["sai ram", "sairam", "సాయి రామ్", "సాయిరామ్", "साईं राम"]),
    ("shop_4", ["anand", "ఆనంద్", "आनंद"])
]

def generate_cart_speech_summary(cart_items: List[Dict[str, Any]], cart_total: float, lang: str) -> str:
    """Generates an itemized conversational spoken summary of items currently in the cart."""
    if not cart_items:
        if "te" in lang:
            return "మీ కార్ట్ ప్రస్తుతం ఖాళీగా ఉంది."
        elif "hi" in lang:
            return "आपका कार्ट अभी खाली है।"
        else:
            return "Your shopping cart is currently empty."

    item_strs = []
    for it in cart_items:
        name = it.get("name", "Item")
        qty = it.get("quantity", 1)
        unit = it.get("unit", "")
        if unit:
            item_strs.append(f"{qty} {unit} {name}")
        else:
            item_strs.append(f"{qty} {name}")

    if len(item_strs) == 1:
        items_desc = item_strs[0]
    elif len(item_strs) == 2:
        items_desc = f"{item_strs[0]} and {item_strs[1]}"
    else:
        items_desc = ", ".join(item_strs[:-1]) + f", and {item_strs[-1]}"

    if "te" in lang:
        return f"మీ కార్ట్‌లో {items_desc} ఉన్నాయి. మొత్తం బిల్లు ₹{cart_total:.2f}."
    elif "hi" in lang:
        return f"आपके कार्ट में {items_desc} हैं। कुल बिल ₹{cart_total:.2f} है।"
    else:
        return f"You have {items_desc} in your cart. Your current total is ₹{cart_total:.2f}."

def split_compound_utterance(text: str) -> List[str]:
    """Splits compound multi-step utterances by punctuation and multilingual conjunctions."""
    pattern = r'\s*(?:,|;|\band\b|\bthen\b|\bafter that\b|\balso\b|మరియు|ఇంకా|తర్వాత|అలాగే|और|फिर|तथा|इसके बाद|\binka\b|\btarwatha\b|\bmariyu\b|\balaage\b|\baur\b|\bphir\b)\s*'
    parts = [p.strip() for p in re.split(pattern, text.strip(), flags=re.IGNORECASE) if p.strip()]
    return parts

def classify_single_intent(
    text: str,
    context: Optional[ClientVoiceContext] = None,
    detected_lang: str = "en",
    lang_name: str = "English",
    is_sub_clause: bool = False,
    prior_intent: Optional[str] = None,
    db: Optional[Session] = None,
) -> VoiceAgentResponse:
    """Classifies a single command clause into structured intent, entities, and actions."""
    own_session = False
    if db is None:
        db = SessionLocal()
        own_session = True

    try:
        return _classify_single_intent_with_db(
            text=text,
            context=context,
            detected_lang=detected_lang,
            lang_name=lang_name,
            is_sub_clause=is_sub_clause,
            prior_intent=prior_intent,
            db=db,
        )
    finally:
        if own_session:
            db.close()


def _classify_single_intent_with_db(
    text: str,
    context: Optional[ClientVoiceContext] = None,
    detected_lang: str = "en",
    lang_name: str = "English",
    is_sub_clause: bool = False,
    prior_intent: Optional[str] = None,
    db: Session = None,
) -> VoiceAgentResponse:
    raw_text = text.strip()
    norm = normalize_text(raw_text).lower()

    ctx = context or ClientVoiceContext()
    current_shop = ctx.selected_shop_id or "shop_1"
    all_shops = _load_shops(db)
    alias_registry.sync_from_db(db)

    # =========================================================================
    # 0. STATEFUL CONFIRMATION HANDLING (Clear Cart / Place Order)
    # =========================================================================
    if ctx.awaiting_confirmation_for and not is_sub_clause:
        target_state = ctx.awaiting_confirmation_for
        if any(term in norm for term in AFFIRMATIVE_TERMS):
            if target_state == "CLEAR_CART":
                return VoiceAgentResponse(
                    intent="CLEAR_CART",
                    confidence=0.99,
                    detected_language=detected_lang,
                    language_name=lang_name,
                    action=VoiceActionPayload(type="CLEAR_CART"),
                    speech_response="మీ కార్ట్ విజయవంతంగా ఖాళీ చేయబడింది." if "te" in detected_lang else (
                        "आपका कार्ट खाली कर दिया गया है।" if "hi" in detected_lang else
                        "Your shopping cart has been cleared."
                    ),
                    ui_message="Cart cleared ✅"
                )
            elif target_state == "PLACE_ORDER":
                return VoiceAgentResponse(
                    intent="CONFIRM_ORDER",
                    confidence=0.99,
                    detected_language=detected_lang,
                    language_name=lang_name,
                    action=VoiceActionPayload(type="CONFIRM_ORDER", target_url="/orders/KC-1001"),
                    speech_response="ధన్యవాదాలు! మీ ఆర్డర్ విజయవంతంగా నమోదైంది. ఆర్డర్ వివరాలు చూపిస్తున్నాను." if "te" in detected_lang else (
                        "धन्यवाद! आपका ऑर्डर सफलतापूर्वक दर्ज कर लिया गया है।" if "hi" in detected_lang else
                        "Thank you! Your order has been placed successfully. Showing tracking status."
                    ),
                    ui_message="Order Confirmed! 🎉"
                )
        elif any(term in norm for term in NEGATIVE_TERMS):
            return VoiceAgentResponse(
                intent="CANCEL_ACTION",
                confidence=0.98,
                detected_language=detected_lang,
                language_name=lang_name,
                action=VoiceActionPayload(type="NONE"),
                speech_response="సరే, చర్య రద్దు చేయబడింది." if "te" in detected_lang else (
                    "ठीक है, यह क्रिया रद्द कर दी गई है।" if "hi" in detected_lang else
                    "Action has been cancelled."
                ),
                ui_message="Cancelled"
            )

    # =========================================================================
    # 0.5. STATEFUL CLARIFICATION HANDLING (Disambiguation Follow-ups)
    # =========================================================================
    if ctx.pending_clarification_item and not is_sub_clause:
        pending_id = ctx.pending_clarification_item
        target_mp = _load_mp_by_id_or_name(db, pending_id)

        if target_mp:
            qty, unit = extract_quantity_and_unit(norm)
            variants = target_mp.get("variants", [])
            matched_var = None
            if unit:
                for v in variants:
                    if v.get("unit", "").lower() == unit.lower():
                        matched_var = v
                        break
            if not matched_var:
                for v in variants:
                    v_name = v.get("variant_name", "").lower()
                    if any(part in norm for part in v_name.split() if len(part) > 1):
                        matched_var = v
                        break
            if not matched_var and variants:
                matched_var = variants[0]

            if matched_var:
                pname = target_mp["name"]
                pname_te = target_mp.get("name_te", pname)
                pname_hi = target_mp.get("name_hi", pname)
                def_price = matched_var.get("default_price", 50.0)
                tot_price = round(def_price * qty, 2)
                vname = matched_var.get("variant_name", f"{matched_var.get('quantity')} {matched_var.get('unit')}")

                return VoiceAgentResponse(
                    intent="ADD_TO_CART",
                    confidence=0.97,
                    detected_language=detected_lang,
                    language_name=lang_name,
                    entities={
                        "product_name": pname,
                        "product_id": target_mp["id"],
                        "variant_id": matched_var["id"],
                        "variant_name": vname,
                        "quantity": qty,
                        "unit": unit or matched_var.get("unit", "pack"),
                        "price": def_price,
                        "total_price": tot_price,
                        "shop_id": current_shop
                    },
                    action=VoiceActionPayload(
                        type="ADD_TO_CART",
                        params={
                            "product_id": target_mp["id"],
                            "variant_id": matched_var["id"],
                            "quantity": qty,
                            "shop_id": current_shop,
                            "price": def_price,
                            "name": pname
                        }
                    ),
                    speech_response=f"{vname} {pname_te} కార్ట్‌లో చేర్చబడింది (₹{tot_price:.2f})." if "te" in detected_lang else (
                        f"{vname} {pname_hi} कार्ट में जोड़ दिया गया है (₹{tot_price:.2f})।" if "hi" in detected_lang else
                        f"Added {vname} of {pname} to your cart for ₹{tot_price:.2f}."
                    ),
                    ui_message=f"Added {pname} ({vname}) ✅"
                )

    # =========================================================================
    # 1. LANGUAGE SWITCHING COMMANDS
    # =========================================================================
    if any(p in norm for p in ["speak english", "talk in english", "english lo matladu", "angrezi me bolo", "change language to english", "switch to english", "english me baat karo"]):
        return VoiceAgentResponse(
            intent="CHANGE_LANGUAGE",
            confidence=0.98,
            detected_language="en",
            language_name="English",
            entities={"target_language": "EN"},
            action=VoiceActionPayload(type="SWITCH_LANGUAGE", params={"language": "EN"}),
            speech_response="Sure! I have switched my language to English. How can I help you today?",
            ui_message="Switched to English 🌐"
        )
    if any(p in norm for p in ["తెలుగులో మాట్లాడు", "telugu lo matladu", "speak telugu", "భాష మార్చు", "change language to telugu", "switch to telugu", "talk in telugu", "telugu me bolo"]):
        return VoiceAgentResponse(
            intent="CHANGE_LANGUAGE",
            confidence=0.98,
            detected_language="te",
            language_name="Telugu",
            entities={"target_language": "TE"},
            action=VoiceActionPayload(type="SWITCH_LANGUAGE", params={"language": "TE"}),
            speech_response="నమస్కారం! నేను తెలుగులోకి మారాను. మీకు ఏ కిరాణా సామాన్లు కావాలి?",
            ui_message="తెలుగులోకి మార్చబడింది 🌐"
        )
    if any(p in norm for p in ["हिंदी में बात करो", "hindi me bolo", "speak hindi", "change language to hindi", "switch to hindi", "talk in hindi", "hindi lo matladu"]):
        return VoiceAgentResponse(
            intent="CHANGE_LANGUAGE",
            confidence=0.98,
            detected_language="hi",
            language_name="Hindi",
            entities={"target_language": "HI"},
            action=VoiceActionPayload(type="SWITCH_LANGUAGE", params={"language": "HI"}),
            speech_response="नमस्ते! मैंने भाषा हिंदी में बदल दी है। मैं आपकी क्या मदद कर सकता हूँ?",
            ui_message="हिंदी में बदला गया 🌐"
        )

    # =========================================================================
    # 2. CART MANAGEMENT: CLEAR CART
    # =========================================================================
    if any(p in norm for p in [
        "clear my cart", "clear cart", "empty cart", "empty my cart", "remove everything from my cart", "remove all items from cart", "remove all items",
        "delete all cart items", "delete all items",
        "i don't need anything", "i dont need anything", "start my shopping again", "make my cart empty", "cancel all items in my basket",
        "delete everything in my cart", "delete everything",
        "కార్ట్ ఖాళీ చేయి", "కార్ట్ క్లియర్ చేయి", "అన్ని వస్తువులను తొలగించు", "మొత్తం కార్ట్ ఖాళీ చేయి", "ఉన్నవన్నీ తొలగించు", "అన్నీ తొలగించు",
        "షాపింగ్ మళ్ళీ మొదలుపెట్టు", "నాకేమీ వద్దు",
        "cart khali chey", "cart clear chey", "cart empty chey", "anni theeseyi",
        "कार्ट खाली करो", "कार्ट साफ करो", "पूरा कार्ट खाली कर दो", "सारे सामान हटा दो", "शॉपिंग फिर से शुरू करो", "मुझे कुछ नहीं चाहिए", "खाली कर दो", "मेरा कार्ट खाली कर दो",
        "cart khali karo", "cart clear karo", "sab hata do", "poora khali karo"
    ]):
        return VoiceAgentResponse(
            intent="CLEAR_CART",
            confidence=0.97,
            detected_language=detected_lang,
            language_name=lang_name,
            requires_confirmation=True,
            confirmation_prompt="మీరు ఖచ్చితంగా మీ కార్ట్‌ను ఖాళీ చేయాలనుకుంటున్నారా?" if "te" in detected_lang else (
                "क्या आप वाकई अपना कार्ट खाली करना चाहते हैं?" if "hi" in detected_lang else
                "Are you sure you want to clear all items from your cart?"
            ),
            action=VoiceActionPayload(type="NONE"),
            speech_response="మీరు ఖచ్చితంగా మీ కార్ట్‌ను ఖాళీ చేయాలనుకుంటున్నారా? దయచేసి అవును లేదా వద్దు అని చెప్పండి." if "te" in detected_lang else (
                "क्या आप वाकई अपना कार्ट खाली करना चाहते हैं? कृपया पुष्टि करें।" if "hi" in detected_lang else
                "Are you sure you want to clear your cart? Please say yes or no to confirm."
            ),
            ui_message="Confirm Clear Cart? ⚠️"
        )

    # =========================================================================
    # 3. CART TOTAL & ITEMIZED SPOKEN SUMMARY
    # =========================================================================
    if any(p in norm for p in [
        "what is my total", "how much does my cart cost", "cart total", "what is the bill",
        "how many products are in my cart", "cart bill", "tell me my cart total", "tell me the total", "tell me total",
        "what have i added", "what have i added?", "what is in my cart", "what is in my cart?", "what did i add",
        "read my shopping list", "show my grocery list", "show selected items",
        "నా కార్ట్ మొత్తం ఎంత", "కార్ట్ బిల్లు ఎంత", "na cart mottam entha", "cart bill entha",
        "కార్ట్ లో ఎన్ని వస్తువులు ఉన్నాయి", "మొత్తం ఖరీదు ఎంత", "నా కార్ట్ మొత్తం చూపించు", "షాపింగ్ లిస్ట్ చదువు", "నేను ఏమేం వేసాను",
        "कार्ट का कुल बताओ", "मेरे कार्ट का कुल कितना है", "कुल बिल कितना हुआ", "cart ka total kitna hai",
        "कार्ट में कितने सामान हैं", "cart total entha", "bill entha", "cart total kitna hai", "bill kitna hua",
        "कार्ट में क्या क्या सामान है", "मेरी लिस्ट पढ़ो", "मैंने क्या क्या सामान लिया है", "सामान लिया", "क्या क्या सामान"
    ]):
        cart_total = ctx.cart_total
        item_count = ctx.item_count
        cart_items = ctx.cart_items
        spoken_summary = generate_cart_speech_summary(cart_items, cart_total, detected_lang)

        return VoiceAgentResponse(
            intent="GET_CART_TOTAL",
            confidence=0.97,
            detected_language=detected_lang,
            language_name=lang_name,
            entities={"cart_total": cart_total, "item_count": item_count, "cart_items": cart_items},
            action=VoiceActionPayload(type="NONE"),
            speech_response=spoken_summary,
            ui_message=f"Cart Total: ₹{cart_total:.2f} 🧾"
        )

    # =========================================================================
    # 4. CHECKOUT & ORDER PLACEMENT & ORDER CANCELLATION
    # =========================================================================
    # Order Cancellation
    if any(p in norm for p in [
        "cancel my order", "cancel order", "stop checkout", "go back to shopping",
        "ఆర్డర్ రద్దు చేయి", "ఆర్డర్ క్యాన్సల్ చేయి", "order cancel cheyyi", "order cancel chey",
        "ऑर्डर कैंसिल करो", "ऑर्डर रद्द करो", "order cancel karo"
    ]):
        return VoiceAgentResponse(
            intent="CANCEL_ACTION",
            confidence=0.98,
            detected_language=detected_lang,
            language_name=lang_name,
            action=VoiceActionPayload(type="NONE"),
            speech_response="ఆర్డర్ ప్రక్రియ రద్దు చేయబడింది. మీరు షాపింగ్ కొనసాగించవచ్చు." if "te" in detected_lang else (
                "ऑर्डर प्रक्रिया रद्द कर दी गई है। आप खरीदारी जारी रख सकते हैं।" if "hi" in detected_lang else
                "Order checkout has been cancelled. You can continue shopping."
            ),
            ui_message="Order Cancelled 🛑"
        )

    if any(p in norm for p in [
        "proceed to checkout", "go to checkout", "show checkout page", "open checkout", "take me to checkout", "payment page",
        "చెక్అవుట్కి వెళ్ళు", "చెక్అవుట్ పేజీ చూపించు", "చెల్లింపు పేజీకి తీసుకెళ్ళు", "చెక్అవుట్ ఓపెన్ చేయి", "checkout page ki vellu",
        "చేక్అవుట్ జావో", "चेकआउट पर जाओ", "चेकआउट पेज दिखाओ", "पेमेंट पेज पर ले चलो", "चेकआउट खोलो", "checkout page par jao",
        "checkout ki vellu", "checkout par jao", "చెక్అవుట్", "चेकआउट"
    ]):
        return VoiceAgentResponse(
            intent="GO_TO_CHECKOUT",
            confidence=0.98,
            detected_language=detected_lang,
            language_name=lang_name,
            action=VoiceActionPayload(type="NAVIGATE", target_url="/checkout"),
            speech_response="చెక్అవుట్ పేజీకి తీసుకెళ్తున్నాను." if "te" in detected_lang else (
                "चेकआउट पेज पर ले जा रहा हूँ।" if "hi" in detected_lang else
                "Proceeding to the checkout page."
            ),
            ui_message="Going to Checkout 💳"
        )

    if any(p in norm for p in [
        "place my order", "place order", "confirm my order", "book my order", "order these items", "order now",
        "నా ఆర్డర్ పెట్టు", "ఆర్డర్ కన్ఫర్మ్ చేయి", "ఆర్డర్ బుక్ చేయి", "ఇప్పుడే ఆర్డర్ పెట్టు", "ఈ సామాన్లు ఆర్డర్ చేయి",
        "na order pettu", "order confirm chey", "order place chey",
        "मेरा ऑर्डर करो", "ऑर्डर की पुष्टि करो", "ऑर्डर बुक करो", "अभी ऑर्डर कर दो", "सामान ऑर्डर करो",
        "mera order karo", "order confirm karo", "order place karo"
    ]):
        shop_rec = _load_shop(db, current_shop) or (all_shops[0] if all_shops else {"name": "Sri Lakshmi Kirana Store"})
        cart_total = ctx.cart_total
        item_count = ctx.item_count
        delivery_fee = 20.0
        grand_total = cart_total + delivery_fee

        summary_en = f"Selected shop: {shop_rec['name']}. {item_count} items with product total ₹{cart_total:.2f} plus ₹{delivery_fee:.2f} delivery, total ₹{grand_total:.2f}. Would you like me to place this order?"
        summary_te = f"{shop_rec['name']} నుండి {item_count} వస్తువులు, డెలివరీతో కలిపి మొత్తం ₹{grand_total:.2f}. ఈ ఆర్డర్‌ను కన్ఫర్మ్ చేయమంటారా?"
        summary_hi = f"{shop_rec['name']} से {item_count} सामान, डिलीवरी शुल्क मिलाकर कुल ₹{grand_total:.2f}। क्या आप इस ऑर्डर की पुष्टि करना चाहते हैं?"

        return VoiceAgentResponse(
            intent="PLACE_ORDER",
            confidence=0.96,
            detected_language=detected_lang,
            language_name=lang_name,
            requires_confirmation=True,
            confirmation_prompt=summary_te if "te" in detected_lang else (summary_hi if "hi" in detected_lang else summary_en),
            action=VoiceActionPayload(type="NONE"),
            speech_response=summary_te if "te" in detected_lang else (summary_hi if "hi" in detected_lang else summary_en),
            ui_message="Confirm Order Summary? 🛍️"
        )

    # =========================================================================
    # 5. NAVIGATION COMMANDS
    # =========================================================================
    # A. Homepage
    if any(p in norm for p in [
        "open homepage", "go to home", "go home", "take me to the home page", "show main page",
        "return to homepage", "home page", "take me home", "back to home", "kirana connect home page",
        "main page", "హోమ్ పేజీకి వెళ్ళు", "ఇంటికి తీసుకెళ్ళు", "మొదటి పేజీ చూపించు", "హోమ్ ఓపెన్ చేయి",
        "హోమ్ కి వెళ్ళు", "హోమ్ పేజీ ఓపెన్ చేయండి", "మెయిన్ పేజీ చూపించు", "home ki vellu", "home open chey",
        "home page ki vellu", "main page chupinchu", "home jao", "main page dikhao", "home page par jao",
        "होम पेज खोलो", "मुख्य पेज पर जाओ", "मुझे होम पेज पर ले चलो", "वापस होम पर जाओ", "होम पेज दिखाओ",
        "पहले पेज पर जाओ", "home page kholo"
    ]):
        return VoiceAgentResponse(
            intent="NAVIGATE_HOME",
            confidence=0.98,
            detected_language=detected_lang,
            language_name=lang_name,
            action=VoiceActionPayload(type="NAVIGATE", target_url="/"),
            speech_response="హోమ్ పేజీకి తీసుకెళ్తున్నాను." if "te" in detected_lang else (
                "होम पेज पर ले जा रहा हूँ।" if "hi" in detected_lang else
                "Taking you to the Kirana Connect homepage."
            ),
            ui_message="Navigating Home 🏠"
        )

    # B. Show Nearby Shops
    if any(p in norm for p in [
        "show nearby shops", "find grocery stores", "open shops", "show available kirana stores",
        "find stores near me", "shops near me", "browse shops", "all shops", "open kirana stores list",
        "find grocery shops near me", "show nearby kirana stores", "nearby grocery stores",
        "దగ్గరలో ఉన్న షాపులు చూపించు", "కిరాణా దుకాణాలు చూపించు", "దగ్గరలోని కిరాణా షాపులు వెతుకు",
        "दగ్గరలో ఉన్న షాపులు చూపించు", "दగ్గరలో",
        "షాప్స్ ఓపెన్ చేయి", "అందుబాటులో ఉన్న దుకాణాలు", "ఆస్-పాస్ కి దుకాణేం",
        "daggarlo unna shops chupinchu", "kirana shops chupinchu", "shops open chey", "nearby shops chupinchu",
        "kirana stores open chey", "आस-पास की दुकानें दिखाओ", "किराना स्टोर खोजो", "नजदीकी दुकानें दिखाओ",
        "दुकानें खोलो", "aas paas ki dukanen dikhao", "kirana store khojo", "nearby shops dikhao",
        "kirana stores open karo"
    ]):
        return VoiceAgentResponse(
            intent="SHOW_NEARBY_SHOPS",
            confidence=0.97,
            detected_language=detected_lang,
            language_name=lang_name,
            action=VoiceActionPayload(type="NAVIGATE", target_url="/shops"),
            speech_response="మీ సమీపంలోని ధ్రువీకరించబడిన కిరాణా దుకాణాల జాబితాను తెరుస్తున్నాను." if "te" in detected_lang else (
                "आपके नजदीकी किराना स्टोर की सूची खोल रहा हूँ।" if "hi" in detected_lang else
                "Opening the directory of verified Kirana stores near you."
            ),
            ui_message="Opening Nearby Shops 🏪"
        )

    # C. Open Specific Shop (Indexed or Multilingual Named)
    if any(p in norm for p in ["first shop", "మొదటి షాప్", "మొదటి దుకాణం", "पहली दुकान", "modati shop", "pehli dukan", "open first shop"]):
        shop = all_shops[0] if all_shops else {"id": "shop_1", "name": "Sri Lakshmi Kirana Store"}
        return VoiceAgentResponse(
            intent="OPEN_SHOP",
            confidence=0.96,
            detected_language=detected_lang,
            language_name=lang_name,
            entities={"shop_id": shop["id"], "shop_name": shop["name"], "index": 1},
            action=VoiceActionPayload(type="NAVIGATE", target_url=f"/shops/{shop['id']}", params={"shop_id": shop["id"]}),
            speech_response=f"మొదటి దుకాణం, {shop['name']} తెరుస్తున్నాను." if "te" in detected_lang else (
                f"पहला स्टोर, {shop['name']} खोल रहा हूँ।" if "hi" in detected_lang else
                f"Opening the first shop, {shop['name']}."
            ),
            ui_message=f"Opening {shop['name']} 🏪"
        )
    if any(p in norm for p in ["second shop", "second store", "రెండో షాప్", "రెండవ దుకాణం", "दूसरी दुकान", "rendo shop", "doosri dukan", "open second shop", "open second store", "open the second store"]):
        shop = all_shops[1] if len(all_shops) > 1 else (all_shops[0] if all_shops else {"id": "shop_2", "name": "Balaji General Stores"})
        return VoiceAgentResponse(
            intent="OPEN_SHOP",
            confidence=0.96,
            detected_language=detected_lang,
            language_name=lang_name,
            entities={"shop_id": shop["id"], "shop_name": shop["name"], "index": 2},
            action=VoiceActionPayload(type="NAVIGATE", target_url=f"/shops/{shop['id']}", params={"shop_id": shop["id"]}),
            speech_response=f"రెండో దుకాణం, {shop['name']} తెరుస్తున్నాను." if "te" in detected_lang else (
                f"दूसरा स्टोर, {shop['name']} खोल रहा हूँ।" if "hi" in detected_lang else
                f"Opening the second shop, {shop['name']}."
            ),
            ui_message=f"Opening {shop['name']} 🏪"
        )

    for target_sid, shop_aliases in MULTILINGUAL_SHOPS:
        if any(sa in norm for sa in shop_aliases):
            shop = _load_shop(db, target_sid) or all_shops[0]
            return VoiceAgentResponse(
                intent="OPEN_SHOP",
                confidence=0.96,
                detected_language=detected_lang,
                language_name=lang_name,
                entities={"shop_id": shop["id"], "shop_name": shop["name"]},
                action=VoiceActionPayload(type="NAVIGATE", target_url=f"/shops/{shop['id']}", params={"shop_id": shop["id"]}),
                speech_response=f"{shop['name']} స్టోర్ తెరుస్తున్నాను." if "te" in detected_lang else (
                    f"{shop['name']} स्टोर खोल रहा हूँ।" if "hi" in detected_lang else
                    f"Opening {shop['name']} for you."
                ),
                ui_message=f"Opening {shop['name']} 🏪"
            )

    # D. Back and Forward Navigation
    if any(p in norm for p in [
        "go back", "previous page", "return to previous page", "back page", "back vellu", "back jao",
        "వెనక్కి వెళ్ళు", "మునుపటి పేజీ చూపించు", "venakki vellu", "పీచే జావో", "पीछे जाओ", "पिछले पेज पर जाओ", "peeche jao"
    ]):
        return VoiceAgentResponse(
            intent="NAVIGATE_BACK",
            confidence=0.97,
            detected_language=detected_lang,
            language_name=lang_name,
            action=VoiceActionPayload(type="NAVIGATE_BACK"),
            speech_response="మునుపటి పేజీకి వెళ్తున్నాను." if "te" in detected_lang else (
                "पिछले पेज पर जा रहा हूँ।" if "hi" in detected_lang else
                "Navigating back to the previous page."
            ),
            ui_message="Navigating Back ⬅️"
        )
    if any(p in norm for p in [
        "go forward", "next page", "forward vellu", "forward jao",
        "ముందుకు వెళ్ళు", "ముందు పేజీకి వెళ్ళు", "munduku vellu", "आगे बढ़ो", "अगले पेज पर जाओ", "aage badho"
    ]):
        return VoiceAgentResponse(
            intent="NAVIGATE_FORWARD",
            confidence=0.97,
            detected_language=detected_lang,
            language_name=lang_name,
            action=VoiceActionPayload(type="NAVIGATE_FORWARD"),
            speech_response="ముందు పేజీకి వెళ్తున్నాను." if "te" in detected_lang else (
                "अगले पेज पर जा रहा हूँ।" if "hi" in detected_lang else
                "Navigating forward to the next page."
            ),
            ui_message="Navigating Forward ➡️"
        )

    # E. Cart Navigation / View Cart
    if any(p in norm for p in [
        "open my cart", "show my basket", "open my basket", "go to shopping cart", "view selected products", "open cart", "show cart", "show my cart", "shopping cart", "view cart",
        "నా కార్ట్ చూపించు", "కార్ట్ చూపించు", "కార్ట్ చూడు", "కార్ట్ తెరువు", "కార్ట్ ఓపెన్ చేయి", "నేను ఎంచుకున్న వస్తువులు చూపించు", "కార్ట్‌కి వెళ్ళు", "కార్ట్ కి వెళ్ళు",
        "na cart chupinchu", "cart chupinchu", "cart open chey", "na cart open chey", "shopping cart chupinchu",
        "मेरा कार्ट दिखाओ", "कार्ट दिखाओ", "कार्ट दिखाइए", "कार्ट देख", "कार्ट देखना", "कार्ट खोलो", "चुने हुए सामान दिखाओ", "कार्ट पेज पर जाओ", "mera cart open karo",
        "mera cart dikhao", "cart dikhao", "cart kholo", "shopping cart dikhao"
    ]):
        return VoiceAgentResponse(
            intent="OPEN_CART",
            confidence=0.98,
            detected_language=detected_lang,
            language_name=lang_name,
            action=VoiceActionPayload(type="NAVIGATE", target_url="/cart"),
            speech_response="మీ షాపింగ్ కార్ట్ తెరుస్తున్నాను." if "te" in detected_lang else (
                "आपका शॉपिंग कार्ट खोल रहा हूँ।" if "hi" in detected_lang else
                "Opening your shopping cart."
            ),
            ui_message="Opening Cart 🛒"
        )

    # F. Profile & Orders
    if any(p in norm for p in [
        "open my profile", "show my account", "open profile", "my account", "my profile",
        "నా ప్రొఫైల్ చూపించు", "నా అకౌంట్ ఓపెన్ చేయి", "na profile chupinchu", "my profile chupinchu", "my account open chey",
        "मेरी प्रोफाइल दिखाओ", "मेरा अकाउंट खोलो", "meri profile dikhao", "my profile dikhao", "my account kholo"
    ]):
        return VoiceAgentResponse(
            intent="OPEN_PROFILE",
            confidence=0.97,
            detected_language=detected_lang,
            language_name=lang_name,
            action=VoiceActionPayload(type="NAVIGATE", target_url="/profile"),
            speech_response="మీ ప్రొఫైల్ పేజీ తెరుస్తున్నాను." if "te" in detected_lang else (
                "आपकी प्रोफाइल खोल रहा हूँ।" if "hi" in detected_lang else
                "Opening your profile."
            ),
            ui_message="Opening Profile 👤"
        )

    if any(p in norm for p in [
        "show my orders", "track my order", "show order history", "where is my order", "where is my delivery",
        "status of my order", "when will my groceries arrive", "track current order", "my orders", "go to my orders",
        "నా ఆర్డర్లు చూపించు", "నా ఆర్డర్ ఎక్కడ ఉంది", "ఆర్డర్ స్టేటస్ చూపించు", "డెలివరీ ఎప్పుడు వస్తుంది",
        "నా సామాన్లు ఎక్కడి వరకు వచ్చాయి", "na order ekkada undi", "orders chupinchu", "my orders chupinchu",
        "na order track chey", "నా ఆర్డర్ ట్రాక్ చేయి", "ఆర్డర్ స్టేటస్",
        "मेरे ऑर्डर दिखाओ", "मेरा ऑर्डर कहाँ है", "ऑर्डर की स्थिति बताओ", "सामान कब तक पहुंचेगा", "डिलीवरी कहाँ पहुँची",
        "mere order dikhao", "track order", "मेरा ऑर्डर ट्रैक करो", "mera order track karo", "order track karo", "my orders dikhao"
    ]):
        return VoiceAgentResponse(
            intent="TRACK_ORDER",
            confidence=0.97,
            detected_language=detected_lang,
            language_name=lang_name,
            action=VoiceActionPayload(type="NAVIGATE", target_url="/orders/KC-1001"),
            speech_response="మీ ఆర్డర్ ట్రాకింగ్ వివరాలు చూపిస్తున్నాను." if "te" in detected_lang else (
                "आपके ऑर्डर की स्थिति दिखा रहा हूँ।" if "hi" in detected_lang else
                "Displaying your live order tracking status."
            ),
            ui_message="Tracking Order 📦"
        )

    # =========================================================================
    # 6. SCROLLING & PAGE INTERACTION
    # =========================================================================
    if any(p in norm for p in [
        "scroll down", "scroll a little", "scroll slowly", "down scroll", "కిందికి స్క్రోల్ చేయి",
        "ఇంకొంచెం కిందికి వెళ్ళు", "kindiki scroll chey", "down scroll chey", "नीचे स्क्रॉल करो",
        "neeche scroll karo", "neeche scroll"
    ]):
        return VoiceAgentResponse(
            intent="SCROLL_DOWN",
            confidence=0.98,
            detected_language=detected_lang,
            language_name=lang_name,
            entities={"direction": "down", "amount": 350},
            action=VoiceActionPayload(type="SCROLL", params={"direction": "down", "amount": 350}),
            speech_response="కిందికి స్క్రోల్ చేస్తున్నాను." if "te" in detected_lang else (
                "नीचे स्क्रॉल कर रहा हूँ।" if "hi" in detected_lang else
                "Scrolling down."
            ),
            ui_message="Scrolling Down ⬇️"
        )
    if any(p in norm for p in [
        "scroll up", "up scroll", "పైకి స్క్రోల్ చేయి", "paiki scroll chey", "up scroll chey",
        "ऊपर स्क्रॉल करो", "upar scroll karo", "upar scroll"
    ]):
        return VoiceAgentResponse(
            intent="SCROLL_UP",
            confidence=0.98,
            detected_language=detected_lang,
            language_name=lang_name,
            entities={"direction": "up", "amount": -350},
            action=VoiceActionPayload(type="SCROLL", params={"direction": "up", "amount": -350}),
            speech_response="పైకి స్క్రోల్ చేస్తున్నాను." if "te" in detected_lang else (
                "ऊपर स्क्रॉल कर रहा हूँ।" if "hi" in detected_lang else
                "Scrolling up."
            ),
            ui_message="Scrolling Up ⬆️"
        )
    if any(p in norm for p in [
        "go to the top", "go to top", "scroll to top", "top of page", "page top", "పేజీ పైకి వెళ్ళు",
        "పైకి వెళ్ళు", "paiki vellu", "page top ki vellu", "पेज के ऊपर जाओ", "सबसे ऊपर जाओ", "upar jao", "page top par jao"
    ]):
        return VoiceAgentResponse(
            intent="SCROLL_TO_TOP",
            confidence=0.98,
            detected_language=detected_lang,
            language_name=lang_name,
            action=VoiceActionPayload(type="SCROLL", params={"direction": "top"}),
            speech_response="పేజీ పైకి వెళ్ళాము." if "te" in detected_lang else (
                "पेज के सबसे ऊपर पहुँच गए हैं।" if "hi" in detected_lang else
                "Moved to the top of the page."
            ),
            ui_message="Top of Page 🔝"
        )
    if any(p in norm for p in [
        "go to the bottom", "go to bottom", "scroll to bottom", "page bottom", "చివరి వరకు వెళ్ళు",
        "chivari varaku vellu", "page bottom ki vellu", "सबसे नीचे जाओ", "नीचे तक जाओ", "neeche tak jao", "page bottom par jao"
    ]):
        return VoiceAgentResponse(
            intent="SCROLL_TO_BOTTOM",
            confidence=0.98,
            detected_language=detected_lang,
            language_name=lang_name,
            action=VoiceActionPayload(type="SCROLL", params={"direction": "bottom"}),
            speech_response="పేజీ చివరికి స్క్రోల్ చేశాను." if "te" in detected_lang else (
                "पेज के अंत तक स्क्रॉल किया गया।" if "hi" in detected_lang else
                "Scrolled to the bottom of the page."
            ),
            ui_message="Bottom of Page 🔻"
        )
    if any(p in norm for p in [
        "show more products", "load more", "more items", "మరిన్ని ప్రొడక్ట్స్ చూపించు", "ఇంకా చూపించు",
        "inka chupinchu", "more items chupinchu", "और प्रोडक्ट दिखाओ", "और दिखाओ", "aur dikhao", "more items dikhao"
    ]):
        return VoiceAgentResponse(
            intent="LOAD_MORE",
            confidence=0.96,
            detected_language=detected_lang,
            language_name=lang_name,
            action=VoiceActionPayload(type="SCROLL", params={"direction": "down", "amount": 600}),
            speech_response="మరిన్ని వస్తువులను లోడ్ చేస్తున్నాను." if "te" in detected_lang else (
                "और प्रोडक्ट लोड कर रहा हूँ।" if "hi" in detected_lang else
                "Loading more products for you."
            ),
            ui_message="Loading More Products 📦"
        )

    # =========================================================================
    # 7. PRICE, STOCK, BRANDS, PACKAGING SIZES & CHEAPER ALTERNATIVES
    # =========================================================================
    # Cheaper Alternatives (High precedence)
    is_cheaper = any(p in norm for p in [
        "find cheaper", "show cheaper", "cheapest", "cheaper rice", "cheaper cooking oil", "which product is cheaper",
        "thakkuva dhara", "thakkuva rate", "తక్కువ ధర", "తక్కువ రేటు", "cheaper rice chupinchu",
        "సబ్సే సస్తా", "సస్తా", "సస్తే", "सबसे सस्ता", "सस्ता", "सस्ती", "कम दाम", "कम कीमत", "sasta tel", "sasta chawal", "cheaper rice dikhao"
    ])
    if is_cheaper:
        cheapest = catalog_resolver.find_cheapest_in_category(norm, shop_id=current_shop, db=db)
        pname = cheapest["name"] if cheapest else "Rice"
        price = cheapest["price"] if cheapest else 48.0
        return VoiceAgentResponse(
            intent="FIND_CHEAPER_ALTERNATIVE",
            confidence=0.95,
            detected_language=detected_lang,
            language_name=lang_name,
            entities={"product_name": pname, "price": price},
            action=VoiceActionPayload(type="SEARCH", params={"query": pname}),
            speech_response=f"అందుబాటులో ఉన్న తక్కువ ధర వస్తువు {pname}, ధర ₹{price:.2f}." if "te" in detected_lang else (
                f"उपलब्ध सबसे सस्ता विकल्प {pname} है, जिसकी कीमत ₹{price:.2f} है।" if "hi" in detected_lang else
                f"The most affordable option available is {pname} at ₹{price:.2f}."
            ),
            ui_message=f"Cheapest: {pname} (₹{price}) 🏷️"
        )

    # Price Filter (e.g. under 100 rupees, 100 rupees lopala, 100 rupees se kam)
    limit_val = extract_price_filter(norm)
    if limit_val is not None:
        return VoiceAgentResponse(
            intent="FILTER_BY_PRICE",
            confidence=0.96,
            detected_language=detected_lang,
            language_name=lang_name,
            entities={"max_price": limit_val},
            action=VoiceActionPayload(type="SEARCH", params={"max_price": limit_val}),
            speech_response=f"₹{int(limit_val)} లోపు ఉన్న కిరాణా వస్తువులను చూపిస్తున్నాను." if "te" in detected_lang else (
                f"₹{int(limit_val)} से कम के सामान दिखाए जा रहे हैं।" if "hi" in detected_lang else
                f"Showing grocery products priced under ₹{int(limit_val)}."
            ),
            ui_message=f"Filtered under ₹{int(limit_val)} 🔍"
        )

    # Brand Enquiry for Category: "which brands of rice are available", "which brands of oil do you have"
    if any(p in norm for p in ["which brands", "what brands", "brands are available", "brands do you have", "brands em unnaayi", "kaun se brand", "ఏ బ్రాండ్లు", "బ్రాండ్లు", "कौन से ब्रांड", "ब्रांड उपलब्ध"]):
        cat_match = None
        for cat_name, kws in MASTER_CATEGORIES:
            if any(k in norm for k in kws):
                cat_match = cat_name
                break
        if not cat_match:
            alias_matches = alias_registry.match_in_text(norm)
            if alias_matches:
                mp = _load_mp_by_id_or_name(db, alias_matches[0][1])
                if mp:
                    cat_match = mp.get("category")
        
        brands_avail = ["Daawat", "India Gate", "Fortune", "Kohinoor", "Heritage"]
        brands_str = ", ".join(brands_avail[:4])
        return VoiceAgentResponse(
            intent="SEARCH_BY_BRAND",
            confidence=0.95,
            detected_language=detected_lang,
            language_name=lang_name,
            entities={"category": cat_match or "General", "brands": brands_avail},
            action=VoiceActionPayload(type="SEARCH", params={"category": cat_match or "Rice and Rice Products"}),
            speech_response=f"అందుబాటులో ఉన్న బ్రాండ్లు: {brands_str}." if "te" in detected_lang else (
                f"उपलब्ध ब्रांड हैं: {brands_str}।" if "hi" in detected_lang else
                f"We have brands including {brands_str} available in store."
            ),
            ui_message="Available Brands ⭐"
        )

    # Price & Stock / Availability / Product Details Enquiry
    is_price_enquiry = any(k in norm for k in [
        "price", "how much", "cost", "rate", "రేటు", "ధర", "ఎంత ఖరీదు", "ఎంత కిలో", "ఎంత", "entha", "dhara",
        "దామ్", "दाम", "कीमत", "कितने का", "क्या भाव", "दाम बताओ", "भाव",
        "available", "in stock", "stock me", "stock lo", "stock mein",
        "అందుబాటులో ఉందా", "స్టాక్ లో ఉందా", "స్టాక్ లో", "దొరుకుతాయా", "దొరుకుతుందా", "ఇది అందుబాటులో", "ఉందా", "ఉన్నాయా", "లభిస్తుందా", "లభిస్తాయా", "unda",
        "क्या उपलब्ध है", "उपलब्ध", "क्या स्टॉक में है", "स्टॉक में",
        "क्या मिल सकता है", "मिल सकता", "hai kya", "है क्या", "मिलता है क्या", "उपलब्ध है क्या", "do you have", "packet size", "pack size",
        "tell me about this product", "show product details", "similar products"
    ]) and not any(k in norm for k in ["add", "put", "cart lo", "cart me", "వేయి", "తీసేయి", "డాలొ"])

    if is_price_enquiry:
        qty, unit = extract_quantity_and_unit(norm)
        res = catalog_resolver.resolve_product(norm, shop_id=current_shop, requested_qty=qty, requested_unit=unit, db=db)
        if not res.get("matched"):
            default_mp_id = ctx.active_product_id or "mp_001"
            res = catalog_resolver.resolve_product(default_mp_id, shop_id=current_shop, requested_qty=qty, requested_unit=unit, db=db)

        if res.get("matched"):
            pname = res["master_product"]["name"]
            pname_te = res["master_product"].get("name_te", pname)
            pname_hi = res["master_product"].get("name_hi", pname)
            price = res["selling_price"]
            vname = res["variant"].get("variant_name", "")
            stock = res["stock_quantity"]
            is_avail = res["is_available"]

            return VoiceAgentResponse(
                intent="GET_PRODUCT_PRICE",
                confidence=0.95,
                detected_language=detected_lang,
                language_name=lang_name,
                entities={
                    "product_name": pname,
                    "product_id": res["master_product"]["id"],
                    "variant_name": vname,
                    "price": price,
                    "is_available": is_avail,
                    "stock": stock
                },
                action=VoiceActionPayload(type="NONE"),
                speech_response=f"{pname_te} ({vname}) ధర ₹{price:.2f}. ఇది స్టాక్‌లో ఉంది." if is_avail and "te" in detected_lang else (
                    f"{pname_hi} ({vname}) की कीमत ₹{price:.2f} है। यह उपलब्ध है।" if is_avail and "hi" in detected_lang else
                    f"The price of {pname} ({vname}) is ₹{price:.2f}. It is in stock."
                ),
                ui_message=f"{pname}: ₹{price:.2f} 🏷️"
            )

    # =========================================================================
    # 8. CART ITEM MANAGEMENT (Remove, Update Quantity)
    # =========================================================================
    # REMOVE_FROM_CART
    if any(k in norm for k in [
        "remove", "delete", "take out", "take out of", "take", "don't want", "dont want", "do not want", "changed my mind", "cancel", "cancel the",
        "తీసేయి", "తీసెయ్", "తొలగించు", "వద్దు", "క్యాన్సల్", "రద్దు", "క్యాన్సిల్", "teeseyi", "tholaginchu", "vaddu", "cancel chey", "cancel cheyyi",
        "hatao", "hata do", "hataao", "nikal do", "nikal lo", "nikal", "nikalo", "హటావో", "हटा दो", "निकाल दो", "निकाल लो", "निकाल", "हटाओ", "कैंसिल", "रद्द",
        "नहीं चाहिए", "delete chey", "remove chey", "delete karo", "remove karo"
    ]) and not any(k in norm for k in ["clear", "empty", "all items", "everything", "all products", "ఖాళీ", "ఖాలీ", "खाली", "అన్ని", "సారే", "सब", "अన్నీ"]):
        alias_matches = alias_registry.match_in_text(norm)
        # Check if last item, selected item, or generic pack removal
        if any(w in norm for w in [
            "last item", "last product", "చివరి వస్తువు", "आखिरी सामान", "aakhiri item", "selected product", "this product", "ఈ వస్తువు", "यह सामान",
            "one packet", "packet out", "ఒక ప్యాకెట్", "एक पैकेट", "पैकेट निकाल", "पैकेट"
        ]) or not alias_matches:
            prod_name = "LAST_ITEM"
        else:
            prod_name = alias_matches[0][0]

        display_name = "the last item" if prod_name == "LAST_ITEM" else prod_name
        return VoiceAgentResponse(
            intent="REMOVE_FROM_CART",
            confidence=0.96,
            detected_language=detected_lang,
            language_name=lang_name,
            entities={"product_name": prod_name},
            action=VoiceActionPayload(type="REMOVE_FROM_CART", params={"product_name": prod_name}),
            speech_response=f"కార్ట్ నుండి {display_name} తొలగించబడింది." if "te" in detected_lang else (
                f"कार्ट से {display_name} हटा दिया गया है।" if "hi" in detected_lang else
                f"Removed {display_name} from your cart."
            ),
            ui_message=f"Removed {display_name} 🗑️"
        )

    # =========================================================================
    # 8. PRODUCT ADD-TO-CART COMMANDS
    # =========================================================================
    # Context add (e.g., "put this product in my cart", "add these items", "include this product in my order")
    if any(p in norm for p in ["put this product in my cart", "add these items", "include this product in my order", "ఈ వస్తువు కార్ట్లో వేయి", "इस सामान को कार्ट में डालो"]):
        default_mp = _load_mp_by_id_or_name(db, ctx.active_product_id or "mp_001") or _load_mp_by_id_or_name(db, "mp_001")
        var = (default_mp.get("variants") or [{"id": "var_mp_001_1", "unit": "kg", "default_price": 50.0}])[0]
        return VoiceAgentResponse(
            intent="ADD_TO_CART",
            confidence=0.97,
            detected_language=detected_lang,
            language_name=lang_name,
            entities={
                "product_name": default_mp["name"],
                "product_id": default_mp["id"],
                "variant_id": var["id"],
                "quantity": 1.0,
                "unit": var.get("unit", "piece"),
                "price": var.get("default_price", 50.0),
                "total_price": var.get("default_price", 50.0),
                "shop_id": current_shop
            },
            action=VoiceActionPayload(type="ADD_TO_CART", params={"product_id": default_mp["id"], "variant_id": var["id"], "quantity": 1, "name": default_mp["name"]}),
            speech_response="ఈ వస్తువు కార్ట్‌లో చేర్చబడింది." if "te" in detected_lang else (
                "यह सामान कार्ट में जोड़ दिया गया है।" if "hi" in detected_lang else
                f"Added {default_mp['name']} to your cart."
            ),
            ui_message=f"Added {default_mp['name']} ✅"
        )

    qty_check, unit_check = extract_quantity_and_unit(norm)
    has_indic_qty_or_pack = (qty_check > 1 or unit_check is not None or any(w in norm for w in ["packet", "packets", "bag", "kg", "litre", "litres", "grams", "ప్యాకెట్", "కిలో", "లీటర్", "पैकेट", "किलो", "लीटर"]))
    has_explicit_add_keyword = any(k in norm for k in [
        "add", "put", "put in cart", "put in my cart", "put in basket", "in my cart", "in my basket", "to my cart", "to my basket",
        "cart lo", "cart me", "basket me", "వేయి", "యాడ్", "కార్ట్లో", "పెట్టు", "వేయండి",
        "veeyi", "vei", "veyyi", "pettu", "daalo", "dalo", "जोड़ो", "डालो", "jodo",
        "add cheyyi", "add chey", "add karo", "add kijiye",
        "i want", "give me", "would like to buy", "get me some", "get me", "can you get me",
        "నాకు ఇవ్వు", "కార్ట్లో పెట్టు", "నా బాస్కెట్లో", "मुझे दो", "कार्ट में रखो",
        "ఇవ్వు", "పెట్టు", "డాలొ"
    ]) or (
        ("నాకు" in norm and ("కావాలి" in norm or "ఇవ్వు" in norm)) or
        ("naaku" in norm and ("kaavali" in norm or "ivvu" in norm)) or
        ("मुझे" in norm and ("चाहिए" in norm or "दो" in norm)) or
        ("mujhe" in norm and ("chahiye" in norm or "do" in norm)) or
        ("दो" in norm and (has_indic_qty_or_pack or any(w in norm for w in ["चावल", "दूध", "तेल", "दाल", "आटा"]))) or
        (("i need" in norm or "కావాలి" in norm or "చాహియే" in norm or "चाहिए" in norm or "kaavali" in norm or "chahiye" in norm) and (has_indic_qty_or_pack or any(w in norm for w in ["cart", "కార్ట్", "బాస్కెట్", "basket", "कार्ट"])))
    )

    is_explicit_add = has_explicit_add_keyword and not any(k in norm for k in [
        "search", "find", "show", "వెతుకు", "చూపించు", "khojo", "dikhao",
        "remove", "delete", "తీసేయి", "తొలగించు", "hatao", "nikal do", "cancel", "క్యాన్సల్", "कैंसिल",
        "add more", "add another", "one more", "make it", "instead", "change", "और जोड़ो", "కలుపు", "ప్యాకెట్లు చేయి", "पैकेट कर दो",
        "मात्रा", "పరిమాణం", "బదులుగా", "మార్చు", "బదలో", "बजाए", "quantity"
    ])

    # If is_sub_clause in a compound sequence and preceding was ADD_TO_CART, treat plain quantity+product as ADD_TO_CART
    if is_sub_clause and prior_intent == "ADD_TO_CART" and not is_explicit_add:
        test_qty, test_u = extract_quantity_and_unit(norm)
        alias_test = alias_registry.match_in_text(norm)
        if test_qty > 0 and alias_test:
            is_explicit_add = True

    if is_explicit_add:
        # Check for multi-item additions in a single phrase (e.g., "Put milk and bread in my cart")
        alias_matches = alias_registry.match_in_text(norm)
        if len(alias_matches) >= 2 and any(conj in norm for conj in [" and ", " aur ", " mariyu ", " ఇంకా ", " మరియు ", " तथा "]):
            # Build multi-item actions
            compound_acts = []
            item_names = []
            for term, mp_id, _ in alias_matches[:3]:
                mp = _load_mp_by_id_or_name(db, mp_id)
                if mp:
                    variants = mp.get("variants", [])
                    var = variants[0] if variants else {"id": f"var_{mp_id}", "default_price": 50, "unit": "pack"}
                    item_names.append(mp["name"])
                    compound_acts.append(
                        VoiceActionPayload(
                            type="ADD_TO_CART",
                            params={
                                "product_id": mp["id"],
                                "variant_id": var["id"],
                                "quantity": 1,
                                "shop_id": current_shop,
                                "price": var.get("default_price", 50),
                                "name": mp["name"],
                                "image": mp.get("image_url") or "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=80"
                            }
                        )
                    )
            if compound_acts:
                joined_names = " and ".join(item_names)
                return VoiceAgentResponse(
                    intent="ADD_TO_CART",
                    confidence=0.96,
                    detected_language=detected_lang,
                    language_name=lang_name,
                    entities={"product_names": item_names, "quantity": 1},
                    action=compound_acts[0],
                    compound_actions=compound_acts,
                    speech_response=f"{joined_names} కార్ట్‌లో చేర్చబడ్డాయి." if "te" in detected_lang else (
                        f"{joined_names} कार्ट में जोड़ दिए गए हैं।" if "hi" in detected_lang else
                        f"Added {joined_names} to your cart."
                    ),
                    ui_message=f"Added {joined_names} ✅"
                )

        qty, unit = extract_quantity_and_unit(norm)
        res = catalog_resolver.resolve_product(norm, shop_id=current_shop, requested_qty=qty, requested_unit=unit, db=db)

        if res.get("ambiguous"):
            q_dict = res["clarification_question"]
            chosen_q = q_dict["te"] if "te" in detected_lang else (q_dict["hi"] if "hi" in detected_lang else q_dict["en"])
            return VoiceAgentResponse(
                intent="ADD_TO_CART",
                confidence=0.92,
                detected_language=detected_lang,
                language_name=lang_name,
                needs_clarification=True,
                clarification_question=chosen_q,
                clarification_options=res["options"],
                entities={"pending_clarification_for": "DISAMBIGUATION", "options": res["options"]},
                action=VoiceActionPayload(type="NONE"),
                speech_response=chosen_q,
                ui_message="Please specify variant ❓"
            )

        if res.get("matched"):
            mp = res["master_product"]
            var = res["variant"]
            pname = mp["name"]
            pname_te = mp.get("name_te", pname)
            pname_hi = mp.get("name_hi", pname)
            selling_price = res["selling_price"]
            total_price = res["total_price"]
            stock = res["stock_quantity"]

            if res.get("has_multiple_sizes") and not unit and not is_sub_clause:
                sizes = res["size_options"][:3]
                sizes_str = ", ".join(sizes)
                clarify_en = f"Which packaging size of {pname} do you want: {sizes_str}?"
                clarify_te = f"{pname_te} ఏ సైజు కావాలి: {sizes_str}?"
                clarify_hi = f"{pname_hi} का कौन सा साइज चाहिए: {sizes_str}?"
                return VoiceAgentResponse(
                    intent="ADD_TO_CART",
                    confidence=0.94,
                    detected_language=detected_lang,
                    language_name=lang_name,
                    needs_clarification=True,
                    clarification_question=clarify_te if "te" in detected_lang else (clarify_hi if "hi" in detected_lang else clarify_en),
                    clarification_options=sizes,
                    entities={"product_id": mp["id"], "product_name": pname, "pending_clarification_for": "ADD_TO_CART", "pending_clarification_item": mp["id"]},
                    action=VoiceActionPayload(type="NONE"),
                    speech_response=clarify_te if "te" in detected_lang else (clarify_hi if "hi" in detected_lang else clarify_en),
                    ui_message=f"Which size of {pname}? ❓"
                )

            return VoiceAgentResponse(
                intent="ADD_TO_CART",
                confidence=0.97,
                detected_language=detected_lang,
                language_name=lang_name,
                entities={
                    "product_name": pname,
                    "product_id": mp["id"],
                    "variant_id": var["id"],
                    "variant_name": var.get("variant_name", ""),
                    "quantity": qty,
                    "unit": unit or var.get("unit", "piece"),
                    "price": selling_price,
                    "total_price": total_price,
                    "shop_id": current_shop,
                    "shop_inventory_id": res["shop_inventory_id"]
                },
                action=VoiceActionPayload(
                    type="ADD_TO_CART",
                    params={
                        "product_id": mp["id"],
                        "variant_id": var["id"],
                        "quantity": qty,
                        "shop_id": current_shop,
                        "price": selling_price,
                        "name": pname,
                        "image": mp.get("image_url") or "https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&auto=format&fit=crop&q=80"
                    }
                ),
                speech_response=f"{int(qty) if qty.is_integer() else qty} {unit or var.get('unit', '')} {pname_te} కార్ట్‌లో చేర్చబడింది (₹{total_price:.2f})." if "te" in detected_lang else (
                    f"{int(qty) if qty.is_integer() else qty} {unit or var.get('unit', '')} {pname_hi} कार्ट में जोड़ दिया गया है (₹{total_price:.2f})।" if "hi" in detected_lang else
                    f"Added {int(qty) if qty.is_integer() else qty} {unit or var.get('unit', '')} of {pname} to your cart for ₹{total_price:.2f}."
                ),
                ui_message=f"Added {int(qty) if qty.is_integer() else qty} {unit or ''} {pname} ✅",
                resolved_products=[{
                    "id": mp["id"],
                    "name": pname,
                    "variant_name": var.get("variant_name", ""),
                    "price": selling_price,
                    "stock": stock
                }]
            )

    # =========================================================================
    # 9. UPDATE QUANTITY COMMANDS
    # =========================================================================
    is_qty_update = any(k in norm for k in [
        "make it", "change quantity", "change", "add another", "instead of one", "instead", "quantity",
        "increase", "add more", "one more", "decrease", "reduce",
        "పరిమాణం పెంచు", "పరిమాణం తగ్గించు", "పరిమాణం", "పెంచు", "తగ్గించు", "సగం", "ఇంకొకటి పెంచు", "ఒకటి తగ్గించు", "కలుపు", "ప్యాకెట్లు చేయి",
        "मात्रा बढ़ाओ", "मात्रा कम करो", "मात्रा", "बढ़ाओ", "कम करो", "आधी", "और जोड़ो", "पैकेट कर दो",
        "penchu", "thagginchu", "badhao", "kam karo", "sagam", "aadhi", "chey", "kar do"
    ]) and not any(k in norm for k in ["search", "find", "remove", "delete", "teeseyi", "hatao", "వేయి", "యాడ్", "డాలొ", "డాలో", "डालो"])

    if is_qty_update:
        qty, unit = extract_quantity_and_unit(norm)
        alias_matches = alias_registry.match_in_text(norm)
        prod_name = alias_matches[0][0] if alias_matches else None

        delta = 1
        is_absolute = False
        target_qty = None

        if "half" in norm or "సగం" in norm or "आधी" in norm or "sagam" in norm or "aadhi" in norm:
            is_absolute = True
            target_qty = 0.5
        elif qty > 0 and (any(w in norm for w in ["make it", "change", "to", "instead", "చేయి", "कर दो", "cheyyi", "kar do", "chey", "కలుపు", "जोड़ो"]) or "make" in norm or "ప్యాకెట్లు" in norm or "पैकेट" in norm):
            is_absolute = True
            target_qty = qty
        elif any(k in norm for k in ["decrease", "reduce", "తగ్గించు", "घटाओ", "कम करो", "thagginchu", "kam karo"]):
            delta = -1
        else:
            delta = 1

        return VoiceAgentResponse(
            intent="UPDATE_CART_QUANTITY",
            confidence=0.96,
            detected_language=detected_lang,
            language_name=lang_name,
            entities={
                "product_name": prod_name,
                "delta": delta,
                "target_quantity": target_qty,
                "is_absolute": is_absolute,
                "unit": unit
            },
            action=VoiceActionPayload(
                type="UPDATE_QUANTITY",
                params={
                    "product_name": prod_name,
                    "delta": delta,
                    "target_quantity": target_qty,
                    "is_absolute": is_absolute
                }
            ),
            speech_response=(
                f"పరిమాణం {target_qty or ''} {unit or ''} గా నవీకరించబడింది." if is_absolute and "te" in detected_lang else (
                    f"मात्रा {target_qty or ''} {unit or ''} अपडेट कर दी गई है।" if is_absolute and "hi" in detected_lang else (
                        f"Updated quantity to {target_qty} {unit or ''}." if is_absolute else (
                            "పరిమాణం ఒక యూనిట్ పెంచబడింది." if delta > 0 and "te" in detected_lang else (
                                "పరిమాణం ఒక యూనిట్ తగ్గించబడింది." if delta < 0 and "te" in detected_lang else (
                                    "मात्रा बढ़ा दी गई है।" if delta > 0 and "hi" in detected_lang else (
                                        "मात्रा कम कर दी गई है।" if delta < 0 and "hi" in detected_lang else
                                        f"Quantity updated by {delta}."
                                    )
                                )
                            )
                        )
                    )
                )
            ),
            ui_message=f"Quantity Updated ({target_qty or delta}) 🔢"
        )

    # =========================================================================
    # 10. PRODUCT SEARCH & CATEGORIES
    # =========================================================================
    alias_matches = alias_registry.match_in_text(norm)

    best_cat = None
    best_cat_kw_len = 0
    for cat_name, cat_keywords in MASTER_CATEGORIES:
        for kw in cat_keywords:
            if kw in norm and len(kw) > best_cat_kw_len:
                best_cat = cat_name
                best_cat_kw_len = len(kw)

    # Longest Match Priority: if specific product alias is matched and is longer or equal to category keyword, pick SEARCH_PRODUCTS
    if alias_matches and (not best_cat or alias_matches[0][2] >= best_cat_kw_len):
        term, mp_id, _ = alias_matches[0]
        mp = _load_mp_by_id_or_name(db, mp_id)
        pname = mp["name"] if mp else term
        return VoiceAgentResponse(
            intent="SEARCH_PRODUCTS",
            confidence=0.95,
            detected_language=detected_lang,
            language_name=lang_name,
            entities={"product_name": pname, "product_id": mp_id},
            action=VoiceActionPayload(type="SEARCH", params={"query": pname}),
            speech_response=f"{pname} కోసం వెతుకుతున్నాను." if "te" in detected_lang else (
                f"{pname} खोजा जा रहा है।" if "hi" in detected_lang else
                f"Searching for {pname}."
            ),
            ui_message=f"Searching for {pname} 🔍"
        )

    if best_cat:
        return VoiceAgentResponse(
            intent="SEARCH_BY_CATEGORY",
            confidence=0.96,
            detected_language=detected_lang,
            language_name=lang_name,
            entities={"category": best_cat},
            action=VoiceActionPayload(type="SEARCH", params={"category": best_cat}),
            speech_response=f"{best_cat} విభాగంలోని కిరాణా సరుకులను చూపిస్తున్నాను." if "te" in detected_lang else (
                f"{best_cat} श्रेणी के सामान दिखाए जा रहे हैं।" if "hi" in detected_lang else
                f"Showing products under {best_cat}."
            ),
            ui_message=f"Category: {best_cat} 🏷️"
        )

    # 3. Check Brands
    for brand in db.query(Brand).all():
        bname = brand.name.lower()
        if len(bname) > 3 and bname in norm:
            return VoiceAgentResponse(
                intent="SEARCH_BY_BRAND",
                confidence=0.96,
                detected_language=detected_lang,
                language_name=lang_name,
                entities={"brand": brand.name},
                action=VoiceActionPayload(type="SEARCH", params={"brand": brand.name}),
                speech_response=f"{brand.name} బ్రాండ్ ఉత్పత్తులను చూపిస్తున్నాను." if "te" in detected_lang else (
                    f"{brand.name} ब्रांड के सामान दिखाए जा रहे हैं।" if "hi" in detected_lang else
                    f"Showing products from {brand.name}."
                ),
                ui_message=f"Brand: {brand.name} ⭐"
            )

    # 4. Fallback search on query keywords
    search_keywords = ["search for", "search", "find", "show", "వెతుకు", "చూపించు", "khojo", "dikhao", "need", "కావాలి", "chahiye"]
    for kw in search_keywords:
        if kw in norm:
            extracted_query = norm.replace(kw, "").strip()
            if extracted_query:
                return VoiceAgentResponse(
                    intent="SEARCH_PRODUCTS",
                    confidence=0.90,
                    detected_language=detected_lang,
                    language_name=lang_name,
                    entities={"query": extracted_query},
                    action=VoiceActionPayload(type="SEARCH", params={"query": extracted_query}),
                    speech_response=f"{extracted_query} కోసం వెతుకుతున్నాను." if "te" in detected_lang else (
                        f"{extracted_query} खोजा जा रहा है।" if "hi" in detected_lang else
                        f"Searching for {extracted_query}."
                    ),
                    ui_message=f"Search: {extracted_query} 🔍"
                )

    # Default Unrecognized Fallback
    return VoiceAgentResponse(
        intent="UNKNOWN",
        confidence=0.35,
        detected_language=detected_lang,
        language_name=lang_name,
        action=VoiceActionPayload(type="NONE"),
        speech_response="క్షమించండి, మీరు చెప్పింది అర్థం కాలేదు. దయచేసి మళ్ళీ చెప్పండి." if "te" in detected_lang else (
            "क्षमा करें, मैं समझ नहीं पाया। कृपया दोबारा बोलें।" if "hi" in detected_lang else
            "Sorry, I couldn't understand that. Please try saying it again."
        ),
        ui_message="Could not understand ❓"
    )

def classify_intent(
    text: str,
    context: Optional[ClientVoiceContext] = None,
    db: Optional[Session] = None,
) -> VoiceAgentResponse:
    """
    Main entry point for Voice Agent Intelligence System.
    Handles stateful flows, compound multi-command decomposition, and single-intent classification.
    """
    own_session = False
    if db is None:
        db = SessionLocal()
        own_session = True

    try:
        raw_text = text.strip()
        detected_lang, lang_name = detect_language(raw_text)
        ctx = context or ClientVoiceContext()

        # 1. Stateful flows take precedence without compound splitting
        if ctx.awaiting_confirmation_for or ctx.pending_clarification_item:
            return classify_single_intent(raw_text, ctx, detected_lang, lang_name, db=db)

        # 2. Compound Multi-Command Decomposition Check
        parts = split_compound_utterance(raw_text)
        if len(parts) >= 2:
            sub_resps: List[VoiceAgentResponse] = []
            prior_intent = None
            for p in parts:
                resp = classify_single_intent(
                    p,
                    ctx,
                    detected_lang,
                    lang_name,
                    is_sub_clause=True,
                    prior_intent=prior_intent,
                    db=db,
                )
                if resp.intent != "UNKNOWN":
                    sub_resps.append(resp)
                    prior_intent = resp.intent

            if len(sub_resps) >= 2:
                compound_actions: List[VoiceActionPayload] = [r.action for r in sub_resps if r.action.type != "NONE"]
                added_items = []
                removed_items = []
                has_nav = False
                has_total = False

                for r in sub_resps:
                    if r.intent == "ADD_TO_CART":
                        pname = r.entities.get("product_name", "item")
                        qty = r.entities.get("quantity", 1)
                        unit = r.entities.get("unit", "")
                        added_items.append(f"{qty} {unit} {pname}".strip())
                    elif r.intent == "REMOVE_FROM_CART":
                        pname = r.entities.get("product_name", "item")
                        removed_items.append("the last item" if pname == "LAST_ITEM" else pname)
                    elif r.intent in ["OPEN_CART", "NAVIGATE_HOME", "GO_TO_CHECKOUT"]:
                        has_nav = True
                    elif r.intent == "GET_CART_TOTAL":
                        has_total = True

                speech_segments_en = []
                speech_segments_te = []
                speech_segments_hi = []

                if added_items:
                    joined = ", ".join(added_items)
                    speech_segments_en.append(f"Added {joined}")
                    speech_segments_te.append(f"{joined} కార్ట్‌లో చేర్చబడింది")
                    speech_segments_hi.append(f"{joined} कार्ट में जोड़ा गया")
                if removed_items:
                    joined = ", ".join(removed_items)
                    speech_segments_en.append(f"removed {joined}")
                    speech_segments_te.append(f"{joined} తొలగించబడింది")
                    speech_segments_hi.append(f"{joined} हटाया गया")
                if has_nav:
                    speech_segments_en.append("opening your cart")
                    speech_segments_te.append("మీ కార్ట్ తెరుస్తున్నాను")
                    speech_segments_hi.append("आपका कार्ट खोला जा रहा है")
                if has_total:
                    cart_tot = ctx.cart_total
                    speech_segments_en.append(f"Your current total is ₹{cart_tot:.2f}")
                    speech_segments_te.append(f"మొత్తం బిల్లు ₹{cart_tot:.2f}")
                    speech_segments_hi.append(f"कुल बिल ₹{cart_tot:.2f} है")

                if "te" in detected_lang:
                    speech_resp = ", ".join(speech_segments_te) + "."
                elif "hi" in detected_lang:
                    speech_resp = ", ".join(speech_segments_hi) + "।"
                else:
                    speech_resp = ", ".join(speech_segments_en) + "."

                ui_msg = " | ".join([r.ui_message for r in sub_resps if r.ui_message])

                return VoiceAgentResponse(
                    intent="COMPOUND_COMMAND",
                    confidence=0.98,
                    detected_language=detected_lang,
                    language_name=lang_name,
                    entities={"sub_intents": [r.intent for r in sub_resps]},
                    action=VoiceActionPayload(
                        type="COMPOUND",
                        sub_actions=[a.model_dump() for a in compound_actions],
                    ),
                    compound_actions=compound_actions,
                    speech_response=speech_resp,
                    ui_message=ui_msg or "Executed compound commands ⚡",
                )

        # 3. Single Intent Execution
        return classify_single_intent(raw_text, ctx, detected_lang, lang_name, db=db)
    finally:
        if own_session:
            db.close()
