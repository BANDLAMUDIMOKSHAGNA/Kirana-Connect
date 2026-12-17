"""
FastAPI Router for Kirana Connect Multilingual Voice Agent Intelligence System.
Handles voice intent classification, command registry queries, dynamic alias
management, and automated benchmark evaluations.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Dict, Any
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.master_product import MasterProduct, ProductAlias
from app.models.user import User
from app.services.catalog_queries import dt_iso
from app.services.security import require_admin
from app.services.voice_agent.schemas import (
    VoiceAgentRequest,
    VoiceAgentResponse,
    AdminAliasItem,
    AdminAddAliasRequest,
    BenchmarkResult
)
from app.services.voice_agent.intent_classifier import classify_intent, MASTER_CATEGORIES
from app.services.voice_agent.alias_registry import alias_registry
from app.services.voice_agent.evaluator import evaluate_voice_agent
from app.services.voice_agent.test_dataset import get_all_test_cases

router = APIRouter(prefix="/voice/agent", tags=["Multilingual Voice Agent"])

COMMAND_REGISTRY_METADATA = [
    {
        "intent": "NAVIGATE_HOME",
        "category": "Navigation",
        "description": "Navigates to the platform homepage",
        "required_entities": [],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Go to homepage / Open home",
            "te": "హోమ్ పేజీకి వెళ్ళు / హోమ్ ఓపెన్ చేయి",
            "hi": "होम पेज खोलो / मुख्य पेज पर जाओ",
            "te_en": "home ki vellu / main page chupinchu",
            "hi_en": "home page par jao / main page dikhao"
        }
    },
    {
        "intent": "SHOW_NEARBY_SHOPS",
        "category": "Navigation",
        "description": "Displays verified neighbourhood Kirana stores with radar map",
        "required_entities": [],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Show nearby shops / Find grocery stores",
            "te": "దగ్గరలో ఉన్న షాపులు చూపించు / కిరాణా దుకాణాలు చూపించు",
            "hi": "आस-पास की दुकानें दिखाओ / किराना स्टोर खोजो",
            "te_en": "nearby shops chupinchu",
            "hi_en": "aas paas ki dukanen dikhao"
        }
    },
    {
        "intent": "OPEN_SHOP",
        "category": "Navigation",
        "description": "Opens a specific Kirana store by name or list index",
        "required_entities": ["shop_id or index"],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Open first shop / Open Lakshmi Kirana Store",
            "te": "మొదటి షాప్ ఓపెన్ చేయి / లక్ష్మి కిరాణా షాప్ ఓపెన్ చేయి",
            "hi": "पहली दुकान खोलो / लक्ष्मी किराना स्टोर खोलो",
            "te_en": "first shop open chey / lakshmi store open chey",
            "hi_en": "pehli dukan kholo / lakshmi store open karo"
        }
    },
    {
        "intent": "NAVIGATE_BACK",
        "category": "Navigation",
        "description": "Navigates back to the previous application view",
        "required_entities": [],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Go back / Return to previous page",
            "te": "వెనక్కి వెళ్ళు / మునుపటి పేజీ చూపించు",
            "hi": "पीछे जाओ / पिछले पेज पर जाओ",
            "te_en": "venakki vellu / back vellu",
            "hi_en": "peeche jao / back jao"
        }
    },
    {
        "intent": "NAVIGATE_FORWARD",
        "category": "Navigation",
        "description": "Navigates forward in history",
        "required_entities": [],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Go forward / Next page",
            "te": "ముందుకు వెళ్ళు / ముందు పేజీకి వెళ్ళు",
            "hi": "आगे बढ़ो / अगले पेज पर जाओ",
            "te_en": "munduku vellu / next page chupinchu",
            "hi_en": "aage badho / next page dikhao"
        }
    },
    {
        "intent": "OPEN_CART",
        "category": "Cart",
        "description": "Opens customer cart view",
        "required_entities": [],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Open my cart / Show my basket",
            "te": "నా కార్ట్ చూపించు / కార్ట్ ఓపెన్ చేయి",
            "hi": "मेरा कार्ट दिखाओ / कार्ट खोलो",
            "te_en": "na cart open chey",
            "hi_en": "mera cart open karo"
        }
    },
    {
        "intent": "OPEN_PROFILE",
        "category": "Account",
        "description": "Opens customer profile / settings",
        "required_entities": [],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Open my profile / Show my account",
            "te": "నా ప్రొఫైల్ చూపించు",
            "hi": "मेरी प्रोफाइल दिखाओ",
            "te_en": "my profile chupinchu",
            "hi_en": "meri profile dikhao"
        }
    },
    {
        "intent": "TRACK_ORDER",
        "category": "Account",
        "description": "Tracks status and live delivery of customer orders",
        "required_entities": [],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Track my order / Where is my delivery",
            "te": "నా ఆర్డర్ ట్రాక్ చేయి / నా ఆర్డర్ ఎక్కడ ఉంది",
            "hi": "मेरा ऑर्डर ट्रैक करो / मेरा ऑर्डर कहाँ है",
            "te_en": "na order track chey",
            "hi_en": "order track karo"
        }
    },
    {
        "intent": "SCROLL_DOWN",
        "category": "Page Interaction",
        "description": "Smoothly scrolls down the current page",
        "required_entities": ["direction"],
        "confidence_threshold": 0.90,
        "sample_utterances": {
            "en": "Scroll down / Scroll a little",
            "te": "కిందికి స్క్రోల్ చేయి",
            "hi": "नीचे स्क्रॉल करो",
            "te_en": "down scroll chey",
            "hi_en": "neeche scroll karo"
        }
    },
    {
        "intent": "SCROLL_UP",
        "category": "Page Interaction",
        "description": "Smoothly scrolls up the current page",
        "required_entities": ["direction"],
        "confidence_threshold": 0.90,
        "sample_utterances": {
            "en": "Scroll up",
            "te": "పైకి స్క్రోల్ చేయి",
            "hi": "ऊपर स्क्रॉल करो",
            "te_en": "up scroll chey",
            "hi_en": "upar scroll karo"
        }
    },
    {
        "intent": "SCROLL_TO_TOP",
        "category": "Page Interaction",
        "description": "Scrolls directly to top of page",
        "required_entities": [],
        "confidence_threshold": 0.90,
        "sample_utterances": {
            "en": "Go to the top / Scroll to top",
            "te": "పేజీ పైకి వెళ్ళు",
            "hi": "पेज के ऊपर जाओ",
            "te_en": "page top ki vellu",
            "hi_en": "page top par jao"
        }
    },
    {
        "intent": "SCROLL_TO_BOTTOM",
        "category": "Page Interaction",
        "description": "Scrolls directly to bottom of page",
        "required_entities": [],
        "confidence_threshold": 0.90,
        "sample_utterances": {
            "en": "Go to the bottom / Scroll to bottom",
            "te": "చివరి వరకు వెళ్ళు",
            "hi": "सबसे नीचे जाओ",
            "te_en": "page bottom ki vellu",
            "hi_en": "page bottom par jao"
        }
    },
    {
        "intent": "LOAD_MORE",
        "category": "Page Interaction",
        "description": "Triggers load more products on storefront",
        "required_entities": [],
        "confidence_threshold": 0.90,
        "sample_utterances": {
            "en": "Show more products / Load more",
            "te": "మరిన్ని ప్రొడక్ట్స్ చూపించు",
            "hi": "और प्रोडक्ट दिखाओ",
            "te_en": "more items chupinchu",
            "hi_en": "more items dikhao"
        }
    },
    {
        "intent": "SEARCH_PRODUCTS",
        "category": "Shopping",
        "description": "Searches catalogue by product name, alias or translation",
        "required_entities": ["product_name"],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Search for rice / Find Tata Salt",
            "te": "బియ్యం చూపించు / టాటా ఉప్పు ఉందా",
            "hi": "चावल दिखाओ / टाटा नमक दिखाओ",
            "te_en": "rice search chey / sona masoori chupinchu",
            "hi_en": "rice search karo / basmati chawal dikhao"
        }
    },
    {
        "intent": "SEARCH_BY_CATEGORY",
        "category": "Shopping",
        "description": "Filters products by one of the 22 master grocery categories",
        "required_entities": ["category"],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Find cooking oil / Show all vegetables",
            "te": "వంట నూనె వెతుకు / కూరగాయలు చూపించు",
            "hi": "खाने का तेल खोजो / सब्जियां दिखाओ",
            "te_en": "cooking oil search chey / vegetables chupinchu",
            "hi_en": "cooking oil search karo / snacks dikhao"
        }
    },
    {
        "intent": "SEARCH_BY_BRAND",
        "category": "Shopping",
        "description": "Filters products by verified brand (e.g. Tata, Aashirvaad, Amul)",
        "required_entities": ["brand"],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Show Aashirvaad products / Find Amul items",
            "te": "ఆశీర్వాద్ ఉత్పత్తులు చూపించు",
            "hi": "आशीर्वाद ब्रांड के सामान दिखाओ",
            "te_en": "tata brand items chupinchu",
            "hi_en": "amul items dikhao"
        }
    },
    {
        "intent": "FILTER_BY_PRICE",
        "category": "Shopping",
        "description": "Filters products under a specific price ceiling",
        "required_entities": ["max_price"],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Show products under 100 rupees / Items below 50",
            "te": "వంద రూపాయల లోపు వస్తువులు చూపించు",
            "hi": "सौ रुपये से कम के सामान दिखाओ",
            "te_en": "100 rupees lopala items",
            "hi_en": "100 rupees se kam items"
        }
    },
    {
        "intent": "FIND_CHEAPER_ALTERNATIVE",
        "category": "Shopping",
        "description": "Finds lowest priced product in active category/shop",
        "required_entities": [],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Show the cheapest cooking oil / Find cheaper rice",
            "te": "తక్కువ ధరలో నూనె చూపించు / తక్కువ ధర బియ్యం",
            "hi": "सबसे सस्ता तेल दिखाओ / कम दाम का चावल",
            "te_en": "cheaper rice chupinchu",
            "hi_en": "sasta chawal dikhao"
        }
    },
    {
        "intent": "ADD_TO_CART",
        "category": "Cart",
        "description": "Adds resolved product variant and quantity to shop cart",
        "required_entities": ["product_name", "quantity", "variant_id"],
        "confidence_threshold": 0.90,
        "sample_utterances": {
            "en": "Add two kilograms of rice / Add one litre of milk",
            "te": "రెండు కిలోల బియ్యం వేయి / ఒక లీటర్ పాలు వేయి",
            "hi": "दो किलो चावल जोड़ो / एक लीटर दूध डालो",
            "te_en": "rice add cheyyi / 2 kgs biyyam cart lo veeyi",
            "hi_en": "chawal cart me daalo / 1 litre milk packet add karo"
        }
    },
    {
        "intent": "REMOVE_FROM_CART",
        "category": "Cart",
        "description": "Removes an item from cart by name",
        "required_entities": ["product_name"],
        "confidence_threshold": 0.90,
        "sample_utterances": {
            "en": "Remove rice / Delete milk",
            "te": "బియ్యం తీసేయి / పాలు తొలగించు",
            "hi": "चावल हटा दो / दूध निकाल दो",
            "te_en": "rice delete chey / milk remove chey",
            "hi_en": "chawal delete karo / doodh hatao"
        }
    },
    {
        "intent": "UPDATE_CART_QUANTITY",
        "category": "Cart",
        "description": "Increases or decreases quantity of item in cart",
        "required_entities": ["delta"],
        "confidence_threshold": 0.90,
        "sample_utterances": {
            "en": "Increase rice quantity / Decrease sugar quantity",
            "te": "బియ్యం పరిమాణం పెంచు / పంచదార తగ్గించు",
            "hi": "चावल की मात्रा बढ़ाओ / चीनी कम करो",
            "te_en": "sugar quantity penchu / rice thagginchu",
            "hi_en": "sugar quantity badhao / rice kam karo"
        }
    },
    {
        "intent": "CLEAR_CART",
        "category": "Cart",
        "description": "Empties the shopping cart with explicit confirmation",
        "required_entities": [],
        "confidence_threshold": 0.95,
        "sample_utterances": {
            "en": "Clear my cart / Empty cart",
            "te": "కార్ట్ ఖాళీ చేయి / కార్ట్ క్లియర్ చేయి",
            "hi": "कार्ट खाली करो / पूरा कार्ट साफ कर दो",
            "te_en": "cart clear chey / cart khali chey",
            "hi_en": "cart clear karo / cart khali karo"
        }
    },
    {
        "intent": "GET_CART_TOTAL",
        "category": "Cart",
        "description": "Calculates and speaks real bill total from cart items",
        "required_entities": [],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "What is my total / How much does my cart cost",
            "te": "నా కార్ట్ మొత్తం ఎంత / కార్ట్ బిల్లు ఎంత",
            "hi": "कार्ट का कुल बताओ / मेरे कार्ट का कुल कितना है",
            "te_en": "cart total entha / bill entha",
            "hi_en": "cart total kitna hai / bill kitna hua"
        }
    },
    {
        "intent": "GET_PRODUCT_PRICE",
        "category": "Shopping",
        "description": "Fetches verified selling price and stock availability",
        "required_entities": ["product_name"],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "What is the price of rice / How much is one litre of milk",
            "te": "బియ్యం ధర ఎంత / ఒక లీటర్ పాలు ఎంత",
            "hi": "चावल की कीमत कितनी है / एक लीटर दूध कितने का है",
            "te_en": "rice price entha / oil rate entha",
            "hi_en": "chawal ka price kitna hai / tel ka rate batao"
        }
    },
    {
        "intent": "GO_TO_CHECKOUT",
        "category": "Checkout",
        "description": "Navigates to the checkout and address verification page",
        "required_entities": [],
        "confidence_threshold": 0.85,
        "sample_utterances": {
            "en": "Proceed to checkout / Go to checkout",
            "te": "చెక్అవుట్కి వెళ్ళు / చెక్అవుట్ పేజీ చూపించు",
            "hi": "चेकआउट पर जाओ / चेकआउट पेज दिखाओ",
            "te_en": "checkout page ki vellu",
            "hi_en": "checkout page par jao"
        }
    },
    {
        "intent": "PLACE_ORDER",
        "category": "Checkout",
        "description": "Summarizes order and asks for explicit confirmation before placement",
        "required_entities": [],
        "confidence_threshold": 0.95,
        "sample_utterances": {
            "en": "Place my order / Confirm my order",
            "te": "నా ఆర్డర్ పెట్టు / ఆర్డర్ కన్ఫర్మ్ చేయి",
            "hi": "मेरा ऑर्डर करो / ऑर्डर की पुष्टि करो",
            "te_en": "order place chey / order confirm chey",
            "hi_en": "order place karo / order confirm karo"
        }
    },
    {
        "intent": "CHANGE_LANGUAGE",
        "category": "System",
        "description": "Switches the assistant language to English, Telugu, or Hindi",
        "required_entities": ["target_language"],
        "confidence_threshold": 0.95,
        "sample_utterances": {
            "en": "Speak English / Switch to English",
            "te": "తెలుగులో మాట్లాడు / భాష మార్చు",
            "hi": "हिंदी में बात करो / भाषा बदलो",
            "te_en": "telugu lo matladu / english lo matladu",
            "hi_en": "hindi me bolo / english me baat karo"
        }
    }
]

@router.post("/understand", response_model=VoiceAgentResponse)
def understand_voice_command(request: VoiceAgentRequest, db: Session = Depends(get_db)):
    """
    Primary multilingual intelligence endpoint.
    Translates customer speech + client context into strict, validated actions.
    """
    if not request.text or not request.text.strip():
        raise HTTPException(status_code=400, detail="Voice command text cannot be empty.")

    response = classify_intent(request.text, context=request.context, db=db)
    return response

@router.get("/registry")
def get_command_registry():
    """Returns the full Command Registry metadata for admin governance."""
    return {
        "total_commands": len(COMMAND_REGISTRY_METADATA),
        "commands": COMMAND_REGISTRY_METADATA,
        "supported_categories": [cat[0] for cat in MASTER_CATEGORIES]
    }

@router.get("/aliases")
def get_alias_dictionary(search: str = Query(None), db: Session = Depends(get_db)):
    """Returns all persistent aliases in the multilingual alias dictionary."""
    alias_registry.sync_from_db(db)
    db_rows = (
        db.query(ProductAlias)
        .options(joinedload(ProductAlias.master_product).joinedload(MasterProduct.category_rel))
        .all()
    )

    enriched = []
    if db_rows:
        for row in db_rows:
            mp = row.master_product
            prod_name = mp.name if mp else row.master_product_id
            cat = mp.category_rel.name if (mp and mp.category_rel) else "General"
            if search:
                s_lower = search.lower()
                if s_lower not in row.alias.lower() and s_lower not in prod_name.lower():
                    continue
            enriched.append({
                "id": row.id,
                "master_product_id": row.master_product_id,
                "product_name": prod_name,
                "alias": row.alias,
                "language": row.language,
                "category": cat,
                "created_at": dt_iso(row.created_at),
            })
    else:
        for item in alias_registry.get_all():
            mp = db.query(MasterProduct).options(joinedload(MasterProduct.category_rel)).filter(MasterProduct.id == item["mp_id"]).first()
            prod_name = mp.name if mp else item["mp_id"]
            cat = mp.category_rel.name if (mp and mp.category_rel) else "General"
            if search:
                s_lower = search.lower()
                if s_lower not in item["alias"].lower() and s_lower not in prod_name.lower():
                    continue
            enriched.append({
                "id": f"alias_{abs(hash(item['alias'])) % 1000000}",
                "master_product_id": item["mp_id"],
                "product_name": prod_name,
                "alias": item["alias"],
                "language": item.get("lang", "en"),
                "category": cat,
                "created_at": "2026-01-01T00:00:00Z",
            })

    return {
        "total_aliases": len(enriched),
        "aliases": enriched
    }

@router.post("/aliases")
def add_product_alias(
    data: AdminAddAliasRequest,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Admin endpoint to dynamically add or update a persistent product alias."""
    mp = db.query(MasterProduct).filter(MasterProduct.id == data.master_product_id).first()
    if not mp:
        raise HTTPException(status_code=404, detail="Referenced master product does not exist.")

    entry = alias_registry.add_alias(
        alias=data.alias,
        mp_id=data.master_product_id,
        lang=data.language,
        db=db,
    )
    return {
        "message": f"Successfully registered alias '{data.alias}' for {mp.name}.",
        "entry": entry
    }

@router.post("/evaluate", response_model=BenchmarkResult)
def run_evaluation_benchmark():
    """
    Executes the comprehensive 775+ multilingual test suite and benchmarks
    intent accuracy, entity accuracy, and category performance.
    """
    result = evaluate_voice_agent()
    return result

@router.get("/dataset-stats")
def get_dataset_statistics():
    """Returns category breakdown of test dataset."""
    cases = get_all_test_cases()
    categories: Dict[str, int] = {}
    for c in cases:
        cat = c["category"]
        categories[cat] = categories.get(cat, 0) + 1
    return {
        "total_test_cases": len(cases),
        "categories": categories
    }
