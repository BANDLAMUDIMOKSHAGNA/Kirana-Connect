"""
Gemini AI Voice Understanding Service.
Extracts structured grocery intent ({ action, items: [{ product_name, quantity, unit }] })
from multilingual customer speech (Telugu, Hindi, English).
Supports Google AI Studio Gemini API with resilient local multilingual NLU fallback.
"""
import json
import re
from typing import List
import httpx
from app.config import settings
from app.schemas.voice import GeminiVoiceNLU, VoiceExtractedItem

TELUGU_NUM_MAP = {
    "ఒక": 1.0, "ఒకటి": 1.0, "రెండు": 2.0, "మూడు": 3.0, "నాలుగు": 4.0,
    "ఐదు": 5.0, "ఆరు": 6.0, "ఏడు": 7.0, "ఎనిమిది": 8.0, "తొమ్మిది": 9.0,
    "పది": 10.0, "అర": 0.5, "పావు": 0.25, "ముప్పావు": 0.75
}

HINDI_NUM_MAP = {
    "एक": 1.0, "दो": 2.0, "तीन": 3.0, "चार": 4.0, "पाँच": 5.0, "पांच": 5.0,
    "छह": 6.0, "सात": 7.0, "आठ": 8.0, "नौ": 9.0, "दस": 10.0,
    "आधा": 0.5, "पाव": 0.25
}

ENGLISH_NUM_MAP = {
    "one": 1.0, "two": 2.0, "three": 3.0, "four": 4.0, "five": 5.0,
    "six": 6.0, "seven": 7.0, "eight": 8.0, "nine": 9.0, "ten": 10.0,
    "half": 0.5, "quarter": 0.25
}

UNIT_MAP = {
    # Telugu units
    "కిలోల": "kg", "కిలో": "kg", "కేజీ": "kg", "కేజీల": "kg", "లీటర్": "litre", "లీటర్ల": "litre",
    "ప్యాకెట్": "pack", "ప్యాకెట్లు": "pack", "బాటిల్": "bottle",
    # Hindi units
    "किलो": "kg", "किग्रा": "kg", "लीटर": "litre", "ली": "litre", "पैकेट": "pack", "बोतल": "bottle",
    # English units
    "kg": "kg", "kgs": "kg", "kilo": "kg", "kilos": "kg", "kilogram": "kg", "kilograms": "kg",
    "litre": "litre", "litres": "litre", "liter": "litre", "liters": "litre", "l": "litre",
    "pack": "pack", "packs": "pack", "packet": "pack", "packets": "pack", "bottle": "bottle"
}

ITEM_VOCABULARY = [
    # Rice
    ("Sona Masoori Rice", ["బియ్యం", "సోనా మసూరి", "చావల్", "chawal", "biyyam", "rice", "sona masoori", "चावल", "सोना मसूरी"]),
    ("Basmati Rice", ["బాస్మతి బియ్యం", "బాస్మతి", "basmati", "biryani rice", "बासमती चावल", "बासमती"]),
    # Oil
    ("Sunflower Oil", ["నూనె", "సన్ ఫ్లవర్ నూనె", "సన్‌ఫ్లవర్", "తేల్", "tel", "noone", "sunflower oil", "oil", "तेल", "सनफ्लावर तेल"]),
    ("Groundnut Oil", ["వేరుశనగ నూనె", "groundnut oil", "peanut oil", "मूंगफली का तेल", "मूंगफली"]),
    # Sugar & Salt
    ("Sugar", ["పంచదార", "చక్కెర", "శక్కర్", "chini", "shakkar", "sugar", "panchadara", "चीनी", "शक्कर"]),
    ("Salt", ["ఉప్పు", "రాళ్ళ ఉప్పు", "నమక్", "uppu", "salt", "namak", "नमक", "टाटा नमक"]),
    # Dals
    ("Toor Dal", ["కంది పప్పు", "కందిపప్పు", "పప్పు", "తువర్ దాల్", "arhar dal", "toor dal", "kandi pappu", "dal", "तुअर दाल", "अरहर दाल", "दाल"]),
    ("Moong Dal", ["పెసర పప్పు", "పెసరపప్పు", "మూంగ్ దాల్", "moong dal", "pesara pappu", "मूंग दाल"]),
    ("Urad Dal", ["మినప గుళ్ళు", "మినప పప్పు", "ఉరద్ దాల్", "urad dal", "minapa pappu", "उड़द दाल"]),
    # Dairy
    ("Milk", ["పాలు", "దూద్", "paalu", "milk", "doodh", "sangam", "दूध", "ताजा दूध"]),
    ("Curd", ["పెరుగు", "దహి", "perugu", "curd", "dahi", "yoghurt", "दही"]),
    ("Ghee", ["నెయ్యి", "ఘీ", "neyyi", "ghee", "घी", "शुद्ध घी"]),
    # Flour & Spices
    ("Atta", ["గోధుమ పిండి", "ఆటా", "godhuma pindi", "atta", "wheat flour", "aashirvaad", "आटा", "गेहूं आटा"]),
    ("Red Chilli Powder", ["కారం పొడి", "కారం", "లాల్ మిర్చి", "karam", "mirchi", "chilli powder", "लाल मिर्च", "मिर्च पाउडर"]),
    ("Turmeric Powder", ["పసుపు పొడి", "పసుపు", "హల్దీ", "pasupu", "haldi", "turmeric", "हल्दी"]),
    # Beverages & Snacks
    ("Tea", ["టీ పొడి", "టీ", "ఛాయ్", "tea", "chai", "tata tea", "चाय", "टाटा चाय"]),
    ("Coffee", ["కాఫీ పొడి", "కాఫీ", "coffee", "bru", "कॉफ़ी", "काफी"]),
    ("Biscuits", ["బిస్కెట్లు", "బిస్కెట్", "బిస్కుట్", "parle-g", "biscuits", "parle", "बिस्कुट", "बिस्कुट"]),
    # Cleaning
    ("Detergent Soap", ["సబ్బు", "బట్టల సబ్బు", "సాబున్", "sabbu", "soap", "rin", "साबुन", "डिटर्जेंट"]),
    ("Dishwash Gel", ["విమ్", "విమ్ జెల్", "గిన్నెల జెల్", "vim", "dishwash", "विम"])
]

def fallback_multilingual_parser(text: str, language: str = "te-IN") -> GeminiVoiceNLU:
    """High-accuracy fallback parser if Gemini API is offline or key is unconfigured."""
    extracted: List[VoiceExtractedItem] = []
    
    # Split composite utterances on conjunctions in Telugu, Hindi, and English
    clauses = re.split(r" మరియు | మరి | ఇంకా | తో పాటు | और | aur | तथा | एवं | and | plus |,|\+", text, flags=re.IGNORECASE)
    
    for clause in clauses:
        clause_clean = clause.strip()
        if not clause_clean:
            continue
            
        # Detect quantity
        quantity = 1.0
        # Check digit numbers
        num_match = re.search(r"(\d+(\.\d+)?)", clause_clean)
        if num_match:
            quantity = float(num_match.group(1))
        else:
            # Check Telugu number words
            for word, val in TELUGU_NUM_MAP.items():
                if word in clause_clean:
                    quantity = val
                    break
            else:
                # Check Hindi number words
                for word, val in HINDI_NUM_MAP.items():
                    if word in clause_clean:
                        quantity = val
                        break
                else:
                    # Check English number words
                    for word, val in ENGLISH_NUM_MAP.items():
                        if re.search(r"\b" + word + r"\b", clause_clean, re.IGNORECASE):
                            quantity = val
                            break
                            
        # Detect unit
        unit = "kg"
        found_unit = False
        for token in clause_clean.split():
            clean_token = re.sub(r"[^\w]", "", token.lower())
            if clean_token in UNIT_MAP:
                unit = UNIT_MAP[clean_token]
                found_unit = True
                break
                
        # Detect item
        found_item_name = None
        for canonical_name, aliases in ITEM_VOCABULARY:
            for alias in aliases:
                if alias.lower() in clause_clean.lower():
                    found_item_name = canonical_name
                    # Infer default unit if user didn't mention unit
                    if not found_unit:
                        if "Oil" in canonical_name or "Milk" in canonical_name or "Dishwash" in canonical_name:
                            unit = "litre"
                        elif "Ghee" in canonical_name or "Biscuits" in canonical_name or "Tea" in canonical_name or "Coffee" in canonical_name or "Soap" in canonical_name:
                            unit = "pack"
                        else:
                            unit = "kg"
                    break
            if found_item_name:
                break
                
        if found_item_name:
            extracted.append(VoiceExtractedItem(
                product_name=found_item_name,
                quantity=quantity,
                unit=unit
            ))

    return GeminiVoiceNLU(
        action="add_to_cart" if extracted else "unknown",
        items=extracted
    )

async def parse_voice_with_gemini(text: str, language: str = "te-IN") -> GeminiVoiceNLU:
    """
    Calls Google AI Studio Gemini API if GEMINI_API_KEY is provided.
    Falls back to high precision rule-based NLU parser automatically.
    """
    if not settings.GEMINI_API_KEY:
        return fallback_multilingual_parser(text, language)
        
    prompt = f"""You are the voice shopping AI engine for 'Kirana Connect', an Indian local grocery marketplace.
The customer spoke this grocery request in language {language}:
"{text}"

Analyze their request and output ONLY a valid JSON object following this exact schema:
{{
  "action": "add_to_cart",
  "items": [
    {{
      "product_name": "<Standardized Product Name in English, e.g. Rice, Oil, Sugar, Toor Dal, Atta>",
      "quantity": <number, e.g. 2, 1, 0.5>,
      "unit": "<kg | litre | pack | bottle>"
    }}
  ]
}}

Rules:
1. Support Telugu (e.g., రెండు కిలోల బియ్యం = 2 kg Rice, ఒక లీటర్ నూనె = 1 litre Oil), Hindi, and English.
2. If multiple items are requested, include all of them in the items array.
3. NEVER invent prices or brand claims; return only product_name, quantity, and unit.
4. Output raw JSON ONLY without markdown fences or additional explanation."""

    url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
    payload = {
        "contents": [
            {
                "parts": [{"text": prompt}]
            }
        ],
        "generationConfig": {
            "temperature": 0.1,
            "responseMimeType": "application/json"
        }
    }
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(url, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                raw_text = data["candidates"][0]["content"]["parts"][0]["text"]
                # Clean any markdown fences if present
                clean_json = re.sub(r"^```json\s*|\s*```$", "", raw_text.strip())
                parsed = json.loads(clean_json)
                items = [
                    VoiceExtractedItem(
                        product_name=it.get("product_name", "Unknown"),
                        quantity=float(it.get("quantity", 1)),
                        unit=it.get("unit", "kg")
                    )
                    for it in parsed.get("items", [])
                ]
                return GeminiVoiceNLU(
                    action=parsed.get("action", "add_to_cart"),
                    items=items
                )
    except Exception as e:
        # Graceful fallback to rule-based engine on any API failure
        pass
        
    return fallback_multilingual_parser(text, language)
