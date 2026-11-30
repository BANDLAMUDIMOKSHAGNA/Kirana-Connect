"""
Multilingual Text Normalizer and Language Intelligence for Kirana Connect Voice Agent.
Handles language identification (EN, TE, HI, Tenglish, Hinglish),
filler removal, number extraction, and unit standardization.
"""
import re
from typing import Tuple, Optional, Dict, Any

TELUGU_SCRIPT_RE = re.compile(r'[\u0C00-\u0C7F]')
HINDI_SCRIPT_RE = re.compile(r'[\u0900-\u097F]')

TELUGU_WORDS = {
    "cheyyi", "chey", "pettu", "veeyi", "vei", "veyyi", "kavali", "kaavali",
    "chupinchu", "chupiyyi", "vellu", "velu", "teeseyi", "theeseyi", "tholiseyi",
    "ekkada", "unnayi", "unnaaya", "enta", "entha", "dharalu", "dhara",
    "thakkuva", "ekkuva", "penchu", "thagginchu", "khali", "avunu", "sare",
    "biyyam", "paalu", "pappu", "noone", "nune", "uppu", "panchadara", "bellam",
    "perugu", "arati", "bangaladumpa", "mirapakayalu", "allam", "vellulli",
    "jeelakarra", "pasupu", "godhuma", "pindi", "karam", "aavalu", "dhaniyalu",
    "atukulu", "maramaralu", "kandi", "pesara", "minapa", "senaga", "vankaya",
    "ullipaya", "ullipayalu", "gurinchi", "munduku", "venakki", "pai", "kindiki"
}

HINDI_WORDS = {
    "karo", "kijiye", "daalo", "dalo", "daal", "rakho", "chahiye", "dikhao",
    "batao", "hatao", "kam", "jyada", "kahan", "kahan_hai", "hai", "hain",
    "aur", "tatha", "mein", "me", "ko", "se", "chawal", "doodh", "dal",
    "tel", "chini", "namak", "aata", "atta", "aloo", "tamatar", "pyaaz",
    "pyaz", "adrak", "lahsun", "haldi", "jeera", "gud", "kela", "dahi",
    "makhan", "ghee", "sabun", "kitna", "keemat", "dam", "sasta", "badhao",
    "ghatao", "pehle", "aage", "peeche", "upar", "neeche", "haan", "theek",
    "kar_do", "chalo", "le_chalo", "kholo", "dekho", "chuno", "jodo"
}

NUMBER_DICT: Dict[str, float] = {
    # English
    "half": 0.5, "quarter": 0.25, "one": 1.0, "two": 2.0, "three": 3.0, "four": 4.0, "five": 5.0,
    "six": 6.0, "seven": 7.0, "eight": 8.0, "nine": 9.0, "ten": 10.0,
    "eleven": 11.0, "twelve": 12.0, "twenty": 20.0, "twenty five": 25.0, "25": 25.0,
    "fifty": 50.0, "50": 50.0, "hundred": 100.0, "one hundred": 100.0, "100": 100.0, "two hundred": 200.0, "five hundred": 500.0,
    
    # Telugu Script
    "అర": 0.5, "పావు": 0.25, "ఒక": 1.0, "ఒకటి": 1.0, "రెండు": 2.0, "మూడు": 3.0, "నాలుగు": 4.0,
    "ఐదు": 5.0, "ఆరు": 6.0, "ఏడు": 7.0, "ఎనిమిది": 8.0, "తొమ్మిది": 9.0, "పది": 10.0,
    "ఇరవై": 20.0, "ఇరవై ఐదు": 25.0, "యాభై": 50.0, "వంద": 100.0, "నూరు": 100.0, "రెండు వందలు": 200.0, "ఐదు వందలు": 500.0,
    
    # Telugu Transliterated
    "ara": 0.5, "paavu": 0.25, "pavu": 0.25, "okati": 1.0, "okka": 1.0, "oka": 1.0,
    "rendu": 2.0, "moodu": 3.0, "mudu": 3.0, "naalugu": 4.0, "nalugu": 4.0,
    "aidu": 5.0, "aaru": 6.0, "eedu": 7.0, "enimidi": 8.0, "tommidi": 9.0, "padi": 10.0,
    "yaabhai": 50.0, "yaabai": 50.0, "vanda": 100.0, "nuru": 100.0,
    
    # Hindi Script
    "आधा": 0.5, "पाव": 0.25, "एक": 1.0, "दो": 2.0, "तीन": 3.0, "चार": 4.0, "पांच": 5.0,
    "पाँच": 5.0, "छह": 6.0, "सात": 7.0, "आठ": 8.0, "नौ": 9.0, "दस": 10.0, "बीस": 20.0,
    "पच्चीस": 25.0, "पचास": 50.0, "सौ": 100.0, "दो सौ": 200.0, "पांच सौ": 500.0,
    
    # Hindi Transliterated
    "aadha": 0.5, "adha": 0.5, "paav": 0.25, "ek": 1.0, "do": 2.0, "teen": 3.0,
    "chaar": 4.0, "char": 4.0, "paanch": 5.0, "panch": 5.0, "chheh": 6.0, "saat": 7.0,
    "aath": 8.0, "nau": 9.0, "das": 10.0, "bees": 20.0, "pachees": 25.0,
    "pachaas": 50.0, "pachas": 50.0, "sau": 100.0
}

UNIT_PATTERNS = [
    # Kg
    (r'(?:(?<=\s)|(?<=\d)|^)(kg|kgs|kilo|kilos|kilogram|kilograms|కిలో|కిలోలు|కిలోల|కేజీ|కేజీల|కేజీలు|किलो|किग्रा|kilogramulu)(?:(?=\s)|[.,!?;:]|$)', 'kg'),
    # Gram
    (r'(?:(?<=\s)|(?<=\d)|^)(g|gm|gms|gram|grams|గ్రాములు|గ్రాముల|గ్రాము|గ్రామ్|గ్రా|ग्राम|gramulu)(?:(?=\s)|[.,!?;:]|$)', 'g'),
    # Litre
    (r'(?:(?<=\s)|(?<=\d)|^)(l|ltr|ltrs|liter|liters|litre|litres|లీటర్|లీటర్లు|లీటర్ల|लीटर|litarlu)(?:(?=\s)|[.,!?;:]|$)', 'litre'),
    # ML
    (r'(?:(?<=\s)|(?<=\d)|^)(ml|milli|millilitre|millilitres|మిల్లీ|मिली)(?:(?=\s)|[.,!?;:]|$)', 'ml'),
    # Packets
    (r'(?:(?<=\s)|(?<=\d)|^)(packet|packets|pack|packs|pkt|pkts|ప్యాకెట్|ప్యాకెట్లు|ప్యాకెట్ల|पैकेट|packetlu)(?:(?=\s)|[.,!?;:]|$)', 'packet'),
    # Bottle
    (r'(?:(?<=\s)|(?<=\d)|^)(bottle|bottles|బాటిల్|బాటిళ్లు|సీసా|बोतल|bottlelu)(?:(?=\s)|[.,!?;:]|$)', 'bottle'),
    # Piece
    (r'(?:(?<=\s)|(?<=\d)|^)(piece|pieces|pc|pcs|పీస్|పీసులు|ముక్క|पीस)(?:(?=\s)|[.,!?;:]|$)', 'piece'),
    # Bag
    (r'(?:(?<=\s)|(?<=\d)|^)(bag|bags|సంచి|సంచులు|బస్తా|బస్తాలు|బ్యాగ్|బ్యాగులు|बोरी)(?:(?=\s)|[.,!?;:]|$)', 'bag')
]

FILLER_PATTERNS = [
    r'\b(please|dayachesi|kripya|zara|koncham|bhaiya|anna|sir|madam)\b',
    r'\b(umm+|uh+|ah+|hmm+)\b',
    r'\b(namaste|hello|hi|hey|good morning|namaskaram)\b'
]

def detect_language(text: str) -> Tuple[str, str]:
    """
    Detects whether the utterance is English, Telugu, Hindi, Tenglish (te-en), or Hinglish (hi-en).
    Returns (lang_code, lang_name).
    """
    clean = text.strip()
    if not clean:
        return ("en", "English")

    has_te_script = bool(TELUGU_SCRIPT_RE.search(clean))
    has_hi_script = bool(HINDI_SCRIPT_RE.search(clean))

    if has_te_script:
        # Check if contains significant English words
        words = clean.split()
        ascii_words = [w for w in words if w.isascii() and len(w) > 1]
        if len(ascii_words) >= 2:
            return ("te-en", "Telugu-English")
        return ("te", "Telugu")

    if has_hi_script:
        words = clean.split()
        ascii_words = [w for w in words if w.isascii() and len(w) > 1]
        if len(ascii_words) >= 2:
            return ("hi-en", "Hindi-English")
        return ("hi", "Hindi")

    # Pure Roman script: check for Tenglish or Hinglish words
    words_lower = [w.lower().strip(".,!?") for w in clean.split()]
    te_count = sum(1 for w in words_lower if w in TELUGU_WORDS)
    hi_count = sum(1 for w in words_lower if w in HINDI_WORDS)

    if te_count > 0 and te_count >= hi_count:
        return ("te-en", "Telugu-English")
    if hi_count > 0:
        return ("hi-en", "Hindi-English")

    return ("en", "English")

def normalize_text(text: str) -> str:
    """Removes noise, trailing punctuation, and normalizes spacing."""
    s = text.strip()
    for pattern in FILLER_PATTERNS:
        s = re.sub(pattern, '', s, flags=re.IGNORECASE)
    # Remove punctuation like ?, ., !, :, ;
    s = re.sub(r'[\?\.\!\:\;]', ' ', s)
    # Normalize multiple spaces
    s = re.sub(r'\s+', ' ', s).strip()
    return s

def extract_quantity_and_unit(text: str) -> Tuple[float, Optional[str]]:
    """
    Extracts numerical quantity and unit from multilingual text.
    Handles '2 kg', 'రెండు కిలోలు', 'do packet', 'half litre', '500 g', etc.
    Default quantity is 1.0 if not specified.
    """
    text_lower = text.lower()
    
    # 1. Look for digit + optional unit, e.g. "2.5 kg", "2kg", "2 packets"
    digit_unit_match = re.search(r'(\d+(?:\.\d+)?)\s*([a-zA-Z\u0C00-\u0C7F\u0900-\u097F]+)?', text_lower)
    quantity = 1.0
    found_unit = None
    
    if digit_unit_match:
        try:
            quantity = float(digit_unit_match.group(1))
        except ValueError:
            quantity = 1.0

    # 2. If no digit found, check word dictionary
    if not digit_unit_match or quantity == 1.0:
        for word, val in NUMBER_DICT.items():
            # Check with Unicode and whitespace-aware boundary
            pattern = r'(?<!\S)' + re.escape(word) + r'(?!\S)'
            if re.search(pattern, text_lower):
                quantity = val
                break

    # 3. Detect Unit
    for pattern, std_unit in UNIT_PATTERNS:
        if re.search(pattern, text_lower):
            found_unit = std_unit
            break

    return (quantity, found_unit)

def extract_price_filter(text: str) -> Optional[float]:
    """
    Extracts numerical price upper limit from multilingual search expressions:
    - 'show products under 100 rupees', 'below 50 rupees'
    - 'వంద రూపాయల లోపు వస్తువులు చూపించు', 'యాభై రూపాయల లోపు సామాన్లు'
    - 'सौ रुपये से कम के सामान दिखाओ', 'पचास रुपये से कम के सामान'
    """
    text_lower = text.lower()

    # 1. Digit match
    digit_match = re.search(r'(?:under|below|లోపు|lopala|se kam|తక్కువ)\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:rupees|రూపాయలు|रुपये|rs|₹)?\s*(?:లోపు|lopala|below|under|se kam|తక్కువ)', text_lower)
    if digit_match:
        val_str = digit_match.group(1) or digit_match.group(2)
        try:
            return float(val_str)
        except ValueError:
            pass

    # 2. Word numbers with limit phrases
    limit_indicators = ["లోపు", "lopala", "se kam", "below", "under", "తక్కువ", "కంటే తక్కువ", "से कम"]
    if any(ind in text_lower for ind in limit_indicators):
        for w, val in NUMBER_DICT.items():
            if val >= 10:
                if w.isascii():
                    if re.search(r'(?:\b|^)' + re.escape(w) + r'(?:\b|$)', text_lower):
                        return val
                else:
                    if w in text_lower:
                        return val

    return None
