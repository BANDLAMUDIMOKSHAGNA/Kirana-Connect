"""
Multilingual Product Alias Registry for Kirana Connect Voice Intelligence.
Maintains authentic product mappings across Telugu script, Hindi script,
English, and Romanized transliterations (Tenglish / Hinglish).
Supports dynamic runtime additions by administrators.
"""
from typing import Dict, List, Optional, Tuple, Any
from datetime import datetime, timezone
import re

# Comprehensive seed alias mappings linking everyday voice terms to master product IDs
SEED_ALIASES: List[Dict[str, str]] = [
    # ---------------- RICE & RICE PRODUCTS (cat_rice) ----------------
    {"alias": "biyyam", "mp_id": "mp_001", "lang": "te-translit"},
    {"alias": "biyam", "mp_id": "mp_001", "lang": "te-translit"},
    {"alias": "బియ్యం", "mp_id": "mp_001", "lang": "te"},
    {"alias": "రైస్", "mp_id": "mp_001", "lang": "te"},
    {"alias": "సోనా మసూరి", "mp_id": "mp_001", "lang": "te"},
    {"alias": "sona masoori", "mp_id": "mp_001", "lang": "en"},
    {"alias": "sona masuri", "mp_id": "mp_001", "lang": "te-translit"},
    {"alias": "chawal", "mp_id": "mp_001", "lang": "hi-translit"},
    {"alias": "చావల్", "mp_id": "mp_001", "lang": "hi-te"},
    {"alias": "चावल", "mp_id": "mp_001", "lang": "hi"},
    {"alias": "सोना मसूरी", "mp_id": "mp_001", "lang": "hi"},
    {"alias": "rice", "mp_id": "mp_001", "lang": "en"},
    {"alias": "raw rice", "mp_id": "mp_001", "lang": "en"},
    {"alias": "basmati", "mp_id": "mp_002", "lang": "en"},
    {"alias": "basmati rice", "mp_id": "mp_002", "lang": "en"},
    {"alias": "బాస్మతి", "mp_id": "mp_002", "lang": "te"},
    {"alias": "బాస్మతి బియ్యం", "mp_id": "mp_002", "lang": "te"},
    {"alias": "बासमती", "mp_id": "mp_002", "lang": "hi"},
    {"alias": "बासमती चावल", "mp_id": "mp_002", "lang": "hi"},
    {"alias": "brown rice", "mp_id": "mp_004", "lang": "en"},
    {"alias": "బ్రౌన్ రైస్", "mp_id": "mp_004", "lang": "te"},
    {"alias": "idli rice", "mp_id": "mp_005", "lang": "en"},
    {"alias": "ఇడ్లీ బియ్యం", "mp_id": "mp_005", "lang": "te"},
    {"alias": "idli biyyam", "mp_id": "mp_005", "lang": "te-translit"},
    {"alias": "poha", "mp_id": "mp_007", "lang": "hi-translit"},
    {"alias": "atukulu", "mp_id": "mp_007", "lang": "te-translit"},
    {"alias": "అటుకులు", "mp_id": "mp_007", "lang": "te"},
    {"alias": "पोहा", "mp_id": "mp_007", "lang": "hi"},
    {"alias": "murmura", "mp_id": "mp_008", "lang": "hi-translit"},
    {"alias": "मुरमुरा", "mp_id": "mp_008", "lang": "hi"},
    {"alias": "మరమరాలు", "mp_id": "mp_008", "lang": "te"},
    {"alias": "మురమురాలు", "mp_id": "mp_008", "lang": "te"},
    {"alias": "puffed rice", "mp_id": "mp_008", "lang": "en"},

    # ---------------- DALS & PULSES (cat_dals) ----------------
    {"alias": "kandi pappu", "mp_id": "mp_018", "lang": "te-translit"},
    {"alias": "kandipappu", "mp_id": "mp_018", "lang": "te-translit"},
    {"alias": "కంది పప్పు", "mp_id": "mp_018", "lang": "te"},
    {"alias": "కందిపప్పు", "mp_id": "mp_018", "lang": "te"},
    {"alias": "toor dal", "mp_id": "mp_018", "lang": "en"},
    {"alias": "arhar dal", "mp_id": "mp_018", "lang": "hi-translit"},
    {"alias": "तुअर दाल", "mp_id": "mp_018", "lang": "hi"},
    {"alias": "अरहर दाल", "mp_id": "mp_018", "lang": "hi"},
    {"alias": "pesara pappu", "mp_id": "mp_019", "lang": "te-translit"},
    {"alias": "పెసర పప్పు", "mp_id": "mp_019", "lang": "te"},
    {"alias": "పెసరపప్పు", "mp_id": "mp_019", "lang": "te"},
    {"alias": "moong dal", "mp_id": "mp_019", "lang": "en"},
    {"alias": "मूंग दाल", "mp_id": "mp_019", "lang": "hi"},
    {"alias": "minapa pappu", "mp_id": "mp_020", "lang": "te-translit"},
    {"alias": "మినప పప్పు", "mp_id": "mp_020", "lang": "te"},
    {"alias": "మినపప్పు", "mp_id": "mp_020", "lang": "te"},
    {"alias": "మినప గుండ్లు", "mp_id": "mp_020", "lang": "te"},
    {"alias": "urad dal", "mp_id": "mp_020", "lang": "en"},
    {"alias": "उड़द दाल", "mp_id": "mp_020", "lang": "hi"},
    {"alias": "chana dal", "mp_id": "mp_021", "lang": "en"},
    {"alias": "శనగ పప్పు", "mp_id": "mp_021", "lang": "te"},
    {"alias": "శనగపప్పు", "mp_id": "mp_021", "lang": "te"},
    {"alias": "senaga pappu", "mp_id": "mp_021", "lang": "te-translit"},
    {"alias": "चना दाल", "mp_id": "mp_021", "lang": "hi"},
    {"alias": "masoor dal", "mp_id": "mp_022", "lang": "en"},
    {"alias": "ఎర్ర కందిపప్పు", "mp_id": "mp_022", "lang": "te"},
    {"alias": "मसूर दाल", "mp_id": "mp_022", "lang": "hi"},
    {"alias": "rajma", "mp_id": "mp_023", "lang": "hi-translit"},
    {"alias": "రాజ్మా", "mp_id": "mp_023", "lang": "te"},
    {"alias": "राजमा", "mp_id": "mp_023", "lang": "hi"},
    {"alias": "kabuli chana", "mp_id": "mp_024", "lang": "en"},
    {"alias": "కాబూలీ శనగలు", "mp_id": "mp_024", "lang": "te"},
    {"alias": "काबुली चना", "mp_id": "mp_024", "lang": "hi"},
    {"alias": "chickpeas", "mp_id": "mp_024", "lang": "en"},

    # ---------------- ATTA & FLOURS (cat_atta) ----------------
    {"alias": "atta", "mp_id": "mp_036", "lang": "hi-translit"},
    {"alias": "godhuma pindi", "mp_id": "mp_036", "lang": "te-translit"},
    {"alias": "గోధుమ పిండి", "mp_id": "mp_036", "lang": "te"},
    {"alias": "आटा", "mp_id": "mp_036", "lang": "hi"},
    {"alias": "गेहूं का आटा", "mp_id": "mp_036", "lang": "hi"},
    {"alias": "wheat flour", "mp_id": "mp_036", "lang": "en"},
    {"alias": "aashirvaad atta", "mp_id": "mp_036", "lang": "en"},
    {"alias": "aashirvaad", "mp_id": "mp_036", "lang": "en"},
    {"alias": "ఆశీర్వాద్", "mp_id": "mp_036", "lang": "te"},
    {"alias": "ఆశీర్వాద్ ఆటా", "mp_id": "mp_036", "lang": "te"},
    {"alias": "ఆశీర్వాద్ పిండి", "mp_id": "mp_036", "lang": "te"},
    {"alias": "आशीर्वाद आटा", "mp_id": "mp_036", "lang": "hi"},
    {"alias": "आशीर्वाद", "mp_id": "mp_036", "lang": "hi"},
    {"alias": "maida", "mp_id": "mp_038", "lang": "hi-translit"},
    {"alias": "మైదా", "mp_id": "mp_038", "lang": "te"},
    {"alias": "मैदा", "mp_id": "mp_038", "lang": "hi"},
    {"alias": "all purpose flour", "mp_id": "mp_038", "lang": "en"},
    {"alias": "besan", "mp_id": "mp_039", "lang": "hi-translit"},
    {"alias": "senaga pindi", "mp_id": "mp_039", "lang": "te-translit"},
    {"alias": "శనగ పిండి", "mp_id": "mp_039", "lang": "te"},
    {"alias": "बेसन", "mp_id": "mp_039", "lang": "hi"},
    {"alias": "gram flour", "mp_id": "mp_039", "lang": "en"},
    {"alias": "ragi flour", "mp_id": "mp_040", "lang": "en"},
    {"alias": "రాగి పిండి", "mp_id": "mp_040", "lang": "te"},
    {"alias": "ragi pindi", "mp_id": "mp_040", "lang": "te-translit"},
    {"alias": "रागी आटा", "mp_id": "mp_040", "lang": "hi"},
    {"alias": "rice flour", "mp_id": "mp_041", "lang": "en"},
    {"alias": "బియ్యం పిండి", "mp_id": "mp_041", "lang": "te"},
    {"alias": "biyyam pindi", "mp_id": "mp_041", "lang": "te-translit"},
    {"alias": "चावल का आटा", "mp_id": "mp_041", "lang": "hi"},
    {"alias": "sooji", "mp_id": "mp_043", "lang": "hi-translit"},
    {"alias": "rava", "mp_id": "mp_043", "lang": "te-translit"},
    {"alias": "బొంబాయి రవ్వ", "mp_id": "mp_043", "lang": "te"},
    {"alias": "सूजी", "mp_id": "mp_043", "lang": "hi"},
    {"alias": "semolina", "mp_id": "mp_043", "lang": "en"},

    # ---------------- EDIBLE OILS (cat_oils) ----------------
    {"alias": "sunflower oil", "mp_id": "mp_051", "lang": "en"},
    {"alias": "సన్ ఫ్లవర్ నూనె", "mp_id": "mp_051", "lang": "te"},
    {"alias": "సన్‌ఫ్లవర్ నూనె", "mp_id": "mp_051", "lang": "te"},
    {"alias": "सनफ्लावर तेल", "mp_id": "mp_051", "lang": "hi"},
    {"alias": "freedom oil", "mp_id": "mp_051", "lang": "en"},
    {"alias": "freedom sunflower oil", "mp_id": "mp_051", "lang": "en"},
    {"alias": "fortune oil", "mp_id": "mp_051", "lang": "en"},
    {"alias": "noone", "mp_id": "mp_051", "lang": "te-translit"},
    {"alias": "nune", "mp_id": "mp_051", "lang": "te-translit"},
    {"alias": "నూనె", "mp_id": "mp_051", "lang": "te"},
    {"alias": "vanta noone", "mp_id": "mp_051", "lang": "te-translit"},
    {"alias": "tel", "mp_id": "mp_051", "lang": "hi-translit"},
    {"alias": "తేల్", "mp_id": "mp_051", "lang": "hi-te"},
    {"alias": "तेल", "mp_id": "mp_051", "lang": "hi"},
    {"alias": "oil", "mp_id": "mp_051", "lang": "en"},
    {"alias": "groundnut oil", "mp_id": "mp_052", "lang": "en"},
    {"alias": "verusenaga noone", "mp_id": "mp_052", "lang": "te-translit"},
    {"alias": "వేరుశనగ నూనె", "mp_id": "mp_052", "lang": "te"},
    {"alias": "मूंगफली का तेल", "mp_id": "mp_052", "lang": "hi"},
    {"alias": "peanut oil", "mp_id": "mp_052", "lang": "en"},
    {"alias": "mustard oil", "mp_id": "mp_053", "lang": "en"},
    {"alias": "sarson ka tel", "mp_id": "mp_053", "lang": "hi-translit"},
    {"alias": "ఆవ నూనె", "mp_id": "mp_053", "lang": "te"},
    {"alias": "सरसों का तेल", "mp_id": "mp_053", "lang": "hi"},
    {"alias": "coconut oil", "mp_id": "mp_054", "lang": "en"},
    {"alias": "kobbari noone", "mp_id": "mp_054", "lang": "te-translit"},
    {"alias": "కొబ్బరి నూనె", "mp_id": "mp_054", "lang": "te"},
    {"alias": "नारियल तेल", "mp_id": "mp_054", "lang": "hi"},

    # ---------------- SPICES & MASALAS (cat_spices) ----------------
    {"alias": "turmeric", "mp_id": "mp_066", "lang": "en"},
    {"alias": "turmeric powder", "mp_id": "mp_066", "lang": "en"},
    {"alias": "pasupu", "mp_id": "mp_066", "lang": "te-translit"},
    {"alias": "pasupu podi", "mp_id": "mp_066", "lang": "te-translit"},
    {"alias": "పసుపు", "mp_id": "mp_066", "lang": "te"},
    {"alias": "పసుపు పొడి", "mp_id": "mp_066", "lang": "te"},
    {"alias": "haldi", "mp_id": "mp_066", "lang": "hi-translit"},
    {"alias": "हल्दी", "mp_id": "mp_066", "lang": "hi"},
    {"alias": "red chilli powder", "mp_id": "mp_067", "lang": "en"},
    {"alias": "chilli powder", "mp_id": "mp_067", "lang": "en"},
    {"alias": "mirchi powder", "mp_id": "mp_067", "lang": "en"},
    {"alias": "mirch powder", "mp_id": "mp_067", "lang": "hi-en"},
    {"alias": "karam", "mp_id": "mp_067", "lang": "te-translit"},
    {"alias": "karam podi", "mp_id": "mp_067", "lang": "te-translit"},
    {"alias": "కారం పొడి", "mp_id": "mp_067", "lang": "te"},
    {"alias": "కారం", "mp_id": "mp_067", "lang": "te"},
    {"alias": "lal mirch", "mp_id": "mp_067", "lang": "hi-translit"},
    {"alias": "लाल मिर्च पाउडर", "mp_id": "mp_067", "lang": "hi"},
    {"alias": "लाल मिर्च", "mp_id": "mp_067", "lang": "hi"},
    {"alias": "coriander powder", "mp_id": "mp_068", "lang": "en"},
    {"alias": "dhaniyala podi", "mp_id": "mp_068", "lang": "te-translit"},
    {"alias": "ధనియాల పొడి", "mp_id": "mp_068", "lang": "te"},
    {"alias": "धनिया पाउडर", "mp_id": "mp_068", "lang": "hi"},
    {"alias": "dhania", "mp_id": "mp_068", "lang": "hi-translit"},
    {"alias": "cumin seeds", "mp_id": "mp_069", "lang": "en"},
    {"alias": "cumin", "mp_id": "mp_069", "lang": "en"},
    {"alias": "jeelakarra", "mp_id": "mp_069", "lang": "te-translit"},
    {"alias": "జీలకర్ర", "mp_id": "mp_069", "lang": "te"},
    {"alias": "jeera", "mp_id": "mp_069", "lang": "hi-translit"},
    {"alias": "जीरा", "mp_id": "mp_069", "lang": "hi"},
    {"alias": "mustard seeds", "mp_id": "mp_070", "lang": "en"},
    {"alias": "aavalu", "mp_id": "mp_070", "lang": "te-translit"},
    {"alias": "ఆవాలు", "mp_id": "mp_070", "lang": "te"},
    {"alias": "rai", "mp_id": "mp_070", "lang": "hi-translit"},
    {"alias": "sarson", "mp_id": "mp_070", "lang": "hi-translit"},
    {"alias": "sarson ke daane", "mp_id": "mp_070", "lang": "hi-translit"},
    {"alias": "सरसों के दाने", "mp_id": "mp_070", "lang": "hi"},
    {"alias": "राई", "mp_id": "mp_070", "lang": "hi"},
    {"alias": "सरसों", "mp_id": "mp_070", "lang": "hi"},
    {"alias": "garam masala", "mp_id": "mp_072", "lang": "en"},
    {"alias": "గరం మసాలా", "mp_id": "mp_072", "lang": "te"},
    {"alias": "गरम मसाला", "mp_id": "mp_072", "lang": "hi"},
    {"alias": "pepper", "mp_id": "mp_071", "lang": "en"},
    {"alias": "black pepper", "mp_id": "mp_071", "lang": "en"},
    {"alias": "miriyalu", "mp_id": "mp_071", "lang": "te-translit"},
    {"alias": "మిరియాలు", "mp_id": "mp_071", "lang": "te"},
    {"alias": "kali mirch", "mp_id": "mp_071", "lang": "hi-translit"},
    {"alias": "काली मिर्च", "mp_id": "mp_071", "lang": "hi"},
    {"alias": "sambar powder", "mp_id": "mp_073", "lang": "en"},
    {"alias": "సాంబార్ పొడి", "mp_id": "mp_073", "lang": "te"},
    {"alias": "rasam powder", "mp_id": "mp_074", "lang": "en"},
    {"alias": "రసం పొడి", "mp_id": "mp_074", "lang": "te"},
    {"alias": "biryani masala", "mp_id": "mp_075", "lang": "en"},
    {"alias": "బిర్యానీ మసాలా", "mp_id": "mp_075", "lang": "te"},
    {"alias": "बिरयानी मसाला", "mp_id": "mp_075", "lang": "hi"},

    # ---------------- SUGAR, SALT & SWEETENERS (cat_sugar_salt) ----------------
    {"alias": "sugar", "mp_id": "mp_086", "lang": "en"},
    {"alias": "white sugar", "mp_id": "mp_086", "lang": "en"},
    {"alias": "panchadara", "mp_id": "mp_086", "lang": "te-translit"},
    {"alias": "పంచదార", "mp_id": "mp_086", "lang": "te"},
    {"alias": "చక్కెర", "mp_id": "mp_086", "lang": "te"},
    {"alias": "chini", "mp_id": "mp_086", "lang": "hi-translit"},
    {"alias": "चीनी", "mp_id": "mp_086", "lang": "hi"},
    {"alias": "shakkar", "mp_id": "mp_086", "lang": "hi-translit"},
    {"alias": "शक्कर", "mp_id": "mp_086", "lang": "hi"},
    {"alias": "jaggery", "mp_id": "mp_089", "lang": "en"},
    {"alias": "bellam", "mp_id": "mp_089", "lang": "te-translit"},
    {"alias": "బెల్లం", "mp_id": "mp_089", "lang": "te"},
    {"alias": "gud", "mp_id": "mp_089", "lang": "hi-translit"},
    {"alias": "गुड़", "mp_id": "mp_089", "lang": "hi"},
    {"alias": "salt", "mp_id": "mp_087", "lang": "en"},
    {"alias": "tata salt", "mp_id": "mp_087", "lang": "en"},
    {"alias": "uppu", "mp_id": "mp_087", "lang": "te-translit"},
    {"alias": "ఉప్పు", "mp_id": "mp_087", "lang": "te"},
    {"alias": "టాటా ఉప్పు", "mp_id": "mp_087", "lang": "te"},
    {"alias": "namak", "mp_id": "mp_087", "lang": "hi-translit"},
    {"alias": "नमक", "mp_id": "mp_087", "lang": "hi"},
    {"alias": "टाटा नमक", "mp_id": "mp_087", "lang": "hi"},
    {"alias": "crystal salt", "mp_id": "mp_088", "lang": "en"},
    {"alias": "kallu uppu", "mp_id": "mp_088", "lang": "te-translit"},
    {"alias": "రాళ్ళ ఉప్పు", "mp_id": "mp_088", "lang": "te"},
    {"alias": "కళ్ళు ఉప్పు", "mp_id": "mp_088", "lang": "te"},
    {"alias": "खड़ा नमक", "mp_id": "mp_088", "lang": "hi"},

    # ---------------- DAIRY & MILK PRODUCTS (cat_dairy) ----------------
    {"alias": "milk", "mp_id": "mp_101", "lang": "en"},
    {"alias": "fresh milk", "mp_id": "mp_101", "lang": "en"},
    {"alias": "toned milk", "mp_id": "mp_101", "lang": "en"},
    {"alias": "paalu", "mp_id": "mp_101", "lang": "te-translit"},
    {"alias": "palu", "mp_id": "mp_101", "lang": "te-translit"},
    {"alias": "పాలు", "mp_id": "mp_101", "lang": "te"},
    {"alias": "పాల", "mp_id": "mp_101", "lang": "te"},
    {"alias": "doodh", "mp_id": "mp_101", "lang": "hi-translit"},
    {"alias": "दूध", "mp_id": "mp_101", "lang": "hi"},
    {"alias": "amul milk", "mp_id": "mp_101", "lang": "en"},
    {"alias": "heritage milk", "mp_id": "mp_101", "lang": "en"},
    {"alias": "curd", "mp_id": "mp_103", "lang": "en"},
    {"alias": "perugu", "mp_id": "mp_103", "lang": "te-translit"},
    {"alias": "పెరుగు", "mp_id": "mp_103", "lang": "te"},
    {"alias": "dahi", "mp_id": "mp_103", "lang": "hi-translit"},
    {"alias": "दही", "mp_id": "mp_103", "lang": "hi"},
    {"alias": "yoghurt", "mp_id": "mp_103", "lang": "en"},
    {"alias": "butter", "mp_id": "mp_104", "lang": "en"},
    {"alias": "amul butter", "mp_id": "mp_104", "lang": "en"},
    {"alias": "అమూల్ బటర్", "mp_id": "mp_104", "lang": "te"},
    {"alias": "अमूल बटर", "mp_id": "mp_104", "lang": "hi"},
    {"alias": "venna", "mp_id": "mp_104", "lang": "te-translit"},
    {"alias": "వెన్న", "mp_id": "mp_104", "lang": "te"},
    {"alias": "makhan", "mp_id": "mp_104", "lang": "hi-translit"},
    {"alias": "मक्खन", "mp_id": "mp_104", "lang": "hi"},
    {"alias": "ghee", "mp_id": "mp_105", "lang": "en"},
    {"alias": "cow ghee", "mp_id": "mp_105", "lang": "en"},
    {"alias": "pure cow ghee", "mp_id": "mp_105", "lang": "en"},
    {"alias": "neyyi", "mp_id": "mp_105", "lang": "te-translit"},
    {"alias": "నెయ్యి", "mp_id": "mp_105", "lang": "te"},
    {"alias": "ఆవు నెయ్యి", "mp_id": "mp_105", "lang": "te"},
    {"alias": "घी", "mp_id": "mp_105", "lang": "hi"},
    {"alias": "paneer", "mp_id": "mp_106", "lang": "en"},
    {"alias": "పన్నీర్", "mp_id": "mp_106", "lang": "te"},
    {"alias": "पनीर", "mp_id": "mp_106", "lang": "hi"},
    {"alias": "cheese", "mp_id": "mp_107", "lang": "en"},
    {"alias": "amul cheese", "mp_id": "mp_107", "lang": "en"},
    {"alias": "చీజ్", "mp_id": "mp_107", "lang": "te"},
    {"alias": "चीज़", "mp_id": "mp_107", "lang": "hi"},

    # ---------------- BREAKFAST & BAKERY (cat_breakfast) ----------------
    {"alias": "bread", "mp_id": "mp_215", "lang": "en"},
    {"alias": "white bread", "mp_id": "mp_215", "lang": "en"},
    {"alias": "sandwich bread", "mp_id": "mp_215", "lang": "en"},
    {"alias": "brown bread", "mp_id": "mp_214", "lang": "en"},
    {"alias": "wheat bread", "mp_id": "mp_214", "lang": "en"},
    {"alias": "బ్రెడ్", "mp_id": "mp_215", "lang": "te"},
    {"alias": "బ్రెడ్డు", "mp_id": "mp_215", "lang": "te"},
    {"alias": "ब्रेड", "mp_id": "mp_215", "lang": "hi"},

    # ---------------- VEGETABLES (cat_veg) ----------------
    {"alias": "onion", "mp_id": "mp_131", "lang": "en"},
    {"alias": "onions", "mp_id": "mp_131", "lang": "en"},
    {"alias": "ullipaya", "mp_id": "mp_131", "lang": "te-translit"},
    {"alias": "ullipayalu", "mp_id": "mp_131", "lang": "te-translit"},
    {"alias": "ఉల్లిపాయలు", "mp_id": "mp_131", "lang": "te"},
    {"alias": "ఉల్లిపాయ", "mp_id": "mp_131", "lang": "te"},
    {"alias": "pyaaz", "mp_id": "mp_131", "lang": "hi-translit"},
    {"alias": "pyaz", "mp_id": "mp_131", "lang": "hi-translit"},
    {"alias": "प्याज", "mp_id": "mp_131", "lang": "hi"},
    {"alias": "tomato", "mp_id": "mp_132", "lang": "en"},
    {"alias": "tomatoes", "mp_id": "mp_132", "lang": "en"},
    {"alias": "టమాటా", "mp_id": "mp_132", "lang": "te"},
    {"alias": "టమాటాలు", "mp_id": "mp_132", "lang": "te"},
    {"alias": "tamatar", "mp_id": "mp_132", "lang": "hi-translit"},
    {"alias": "टमाटर", "mp_id": "mp_132", "lang": "hi"},
    {"alias": "potato", "mp_id": "mp_133", "lang": "en"},
    {"alias": "potatoes", "mp_id": "mp_133", "lang": "en"},
    {"alias": "bangaladumpa", "mp_id": "mp_133", "lang": "te-translit"},
    {"alias": "బంగాళాదుంపలు", "mp_id": "mp_133", "lang": "te"},
    {"alias": "aloo", "mp_id": "mp_133", "lang": "hi-translit"},
    {"alias": "alu", "mp_id": "mp_133", "lang": "hi-translit"},
    {"alias": "आलू", "mp_id": "mp_133", "lang": "hi"},
    {"alias": "brinjal", "mp_id": "mp_134", "lang": "en"},
    {"alias": "eggplant", "mp_id": "mp_134", "lang": "en"},
    {"alias": "vankaya", "mp_id": "mp_134", "lang": "te-translit"},
    {"alias": "వంకాయ", "mp_id": "mp_134", "lang": "te"},
    {"alias": "baingan", "mp_id": "mp_134", "lang": "hi-translit"},
    {"alias": "बैंगन", "mp_id": "mp_134", "lang": "hi"},
    {"alias": "carrot", "mp_id": "mp_135", "lang": "en"},
    {"alias": "carrots", "mp_id": "mp_135", "lang": "en"},
    {"alias": "క్యారెట్", "mp_id": "mp_135", "lang": "te"},
    {"alias": "క్యారెట్లు", "mp_id": "mp_135", "lang": "te"},
    {"alias": "gajar", "mp_id": "mp_135", "lang": "hi-translit"},
    {"alias": "गाजर", "mp_id": "mp_135", "lang": "hi"},
    {"alias": "green chilli", "mp_id": "mp_137", "lang": "en"},
    {"alias": "green chillies", "mp_id": "mp_137", "lang": "en"},
    {"alias": "pachi mirapa", "mp_id": "mp_137", "lang": "te-translit"},
    {"alias": "పచ్చి మిరపకాయలు", "mp_id": "mp_137", "lang": "te"},
    {"alias": "hari mirch", "mp_id": "mp_137", "lang": "hi-translit"},
    {"alias": "हरी मिर्च", "mp_id": "mp_137", "lang": "hi"},
    {"alias": "ginger", "mp_id": "mp_141", "lang": "en"},
    {"alias": "allam", "mp_id": "mp_141", "lang": "te-translit"},
    {"alias": "అల్లం", "mp_id": "mp_141", "lang": "te"},
    {"alias": "adrak", "mp_id": "mp_141", "lang": "hi-translit"},
    {"alias": "अदरक", "mp_id": "mp_141", "lang": "hi"},
    {"alias": "garlic", "mp_id": "mp_142", "lang": "en"},
    {"alias": "vellulli", "mp_id": "mp_142", "lang": "te-translit"},
    {"alias": "వెల్లుల్లి", "mp_id": "mp_142", "lang": "te"},
    {"alias": "lahsun", "mp_id": "mp_142", "lang": "hi-translit"},
    {"alias": "लहसुन", "mp_id": "mp_142", "lang": "hi"},

    # ---------------- FRUITS (cat_fruits) ----------------
    {"alias": "banana", "mp_id": "mp_116", "lang": "en"},
    {"alias": "bananas", "mp_id": "mp_116", "lang": "en"},
    {"alias": "arati pandlu", "mp_id": "mp_116", "lang": "te-translit"},
    {"alias": "అరటి పండ్లు", "mp_id": "mp_116", "lang": "te"},
    {"alias": "kela", "mp_id": "mp_116", "lang": "hi-translit"},
    {"alias": "केला", "mp_id": "mp_116", "lang": "hi"},
    {"alias": "apple", "mp_id": "mp_117", "lang": "en"},
    {"alias": "ఆపిల్", "mp_id": "mp_117", "lang": "te"},
    {"alias": "seb", "mp_id": "mp_117", "lang": "hi-translit"},
    {"alias": "सेब", "mp_id": "mp_117", "lang": "hi"},
    {"alias": "orange", "mp_id": "mp_118", "lang": "en"},
    {"alias": "నారింజ", "mp_id": "mp_118", "lang": "te"},
    {"alias": "santra", "mp_id": "mp_118", "lang": "hi-translit"},
    {"alias": "संतरा", "mp_id": "mp_118", "lang": "hi"},

    # ---------------- BISCUITS & SNACKS (cat_snacks) ----------------
    {"alias": "parle g", "mp_id": "mp_151", "lang": "en"},
    {"alias": "parle-g", "mp_id": "mp_151", "lang": "en"},
    {"alias": "పార్లే-జి", "mp_id": "mp_151", "lang": "te"},
    {"alias": "पारले-जी", "mp_id": "mp_151", "lang": "hi"},
    {"alias": "marie biscuits", "mp_id": "mp_152", "lang": "en"},
    {"alias": "మారీ బిస్కెట్లు", "mp_id": "mp_152", "lang": "te"},
    {"alias": "good day", "mp_id": "mp_153", "lang": "en"},
    {"alias": "గుడ్ డే", "mp_id": "mp_153", "lang": "te"},
    {"alias": "गुड डे", "mp_id": "mp_153", "lang": "hi"},
    {"alias": "biscuits", "mp_id": "mp_151", "lang": "en"},
    {"alias": "biscuit", "mp_id": "mp_151", "lang": "en"},
    {"alias": "బిస్కెట్లు", "mp_id": "mp_151", "lang": "te"},
    {"alias": "బిస్కెట్", "mp_id": "mp_151", "lang": "te"},
    {"alias": "बिस्कुट", "mp_id": "mp_151", "lang": "hi"},
    {"alias": "potato chips", "mp_id": "mp_155", "lang": "en"},
    {"alias": "chips", "mp_id": "mp_155", "lang": "en"},
    {"alias": "చిప్స్", "mp_id": "mp_155", "lang": "te"},
    {"alias": "lays", "mp_id": "mp_155", "lang": "en"},
    {"alias": "mixture", "mp_id": "mp_156", "lang": "en"},
    {"alias": "మిక్చర్", "mp_id": "mp_156", "lang": "te"},
    {"alias": "మిక్స్చర్", "mp_id": "mp_156", "lang": "te"},
    {"alias": "namkeen", "mp_id": "mp_157", "lang": "hi-translit"},
    {"alias": "నమ్కీన్", "mp_id": "mp_157", "lang": "te"},
    {"alias": "नमकीन", "mp_id": "mp_157", "lang": "hi"},

    # ---------------- TEA, COFFEE & BEVERAGES (cat_beverages) ----------------
    {"alias": "tea", "mp_id": "mp_181", "lang": "en"},
    {"alias": "chai", "mp_id": "mp_181", "lang": "hi-translit"},
    {"alias": "tea podi", "mp_id": "mp_181", "lang": "te-translit"},
    {"alias": "టీ పొడి", "mp_id": "mp_181", "lang": "te"},
    {"alias": "టీ", "mp_id": "mp_181", "lang": "te"},
    {"alias": "चाय", "mp_id": "mp_181", "lang": "hi"},
    {"alias": "tata tea", "mp_id": "mp_181", "lang": "en"},
    {"alias": "coffee", "mp_id": "mp_183", "lang": "en"},
    {"alias": "coffee powder", "mp_id": "mp_183", "lang": "en"},
    {"alias": "కాఫీ పొడి", "mp_id": "mp_183", "lang": "te"},
    {"alias": "కాఫీ", "mp_id": "mp_183", "lang": "te"},
    {"alias": "कॉफ़ी", "mp_id": "mp_183", "lang": "hi"},
    {"alias": "bru", "mp_id": "mp_183", "lang": "en"},
    {"alias": "horlicks", "mp_id": "mp_185", "lang": "en"},
    {"alias": "హార్లిక్స్", "mp_id": "mp_185", "lang": "te"},

    # ---------------- PERSONAL CARE (cat_personal_care) ----------------
    {"alias": "soap", "mp_id": "mp_206", "lang": "en"},
    {"alias": "soaps", "mp_id": "mp_206", "lang": "en"},
    {"alias": "bathing soap", "mp_id": "mp_206", "lang": "en"},
    {"alias": "sabbu", "mp_id": "mp_206", "lang": "te-translit"},
    {"alias": "సబ్బు", "mp_id": "mp_206", "lang": "te"},
    {"alias": "సబ్బులు", "mp_id": "mp_206", "lang": "te"},
    {"alias": "స్నానం సబ్బు", "mp_id": "mp_206", "lang": "te"},
    {"alias": "sabun", "mp_id": "mp_206", "lang": "hi-translit"},
    {"alias": "साबुन", "mp_id": "mp_206", "lang": "hi"},
    {"alias": "dettol soap", "mp_id": "mp_206", "lang": "en"},
    {"alias": "dettol soaps", "mp_id": "mp_206", "lang": "en"},
    {"alias": "lux", "mp_id": "mp_207", "lang": "en"},
    {"alias": "dove", "mp_id": "mp_208", "lang": "en"},
    {"alias": "shampoo", "mp_id": "mp_209", "lang": "en"},
    {"alias": "షాంపూ", "mp_id": "mp_209", "lang": "te"},
    {"alias": "शैम्पू", "mp_id": "mp_209", "lang": "hi"},
    {"alias": "toothpaste", "mp_id": "mp_210", "lang": "en"},
    {"alias": "colgate", "mp_id": "mp_210", "lang": "en"},
    {"alias": "కోల్గేట్", "mp_id": "mp_210", "lang": "te"},
    {"alias": "कोलगेट", "mp_id": "mp_210", "lang": "hi"},

    # ---------------- HOUSEHOLD CLEANING (cat_cleaning) ----------------
    {"alias": "detergent", "mp_id": "mp_221", "lang": "en"},
    {"alias": "surf excel", "mp_id": "mp_221", "lang": "en"},
    {"alias": "సర్ఫ్ ఎక్సెల్", "mp_id": "mp_221", "lang": "te"},
    {"alias": "సర్ఫ్", "mp_id": "mp_221", "lang": "te"},
    {"alias": "सर्फ एक्सेल", "mp_id": "mp_221", "lang": "hi"},
    {"alias": "detergent powder", "mp_id": "mp_221", "lang": "en"},
    {"alias": "battala soap", "mp_id": "mp_221", "lang": "te-translit"},
    {"alias": "బట్టల సబ్బు", "mp_id": "mp_221", "lang": "te"},
    {"alias": "డిటర్జెంట్", "mp_id": "mp_221", "lang": "te"},
    {"alias": "डिटर्जेंट पाउडर", "mp_id": "mp_221", "lang": "hi"},
    {"alias": "dishwash", "mp_id": "mp_223", "lang": "en"},
    {"alias": "vim", "mp_id": "mp_223", "lang": "en"},
    {"alias": "vim liquid", "mp_id": "mp_223", "lang": "en"},
    {"alias": "vim bar", "mp_id": "mp_223", "lang": "en"},
    {"alias": "విమ్", "mp_id": "mp_223", "lang": "te"},
    {"alias": "గిన్నెల సబ్బు", "mp_id": "mp_223", "lang": "te"},
    {"alias": "विम", "mp_id": "mp_223", "lang": "hi"},
    {"alias": "floor cleaner", "mp_id": "mp_224", "lang": "en"},
    {"alias": "lysol", "mp_id": "mp_224", "lang": "en"}
]

class AliasRegistry:
    """Manages the multilingual alias dictionary backed by PostgreSQL with fast in-memory matching."""

    def __init__(self):
        self.aliases: List[Dict[str, str]] = list(SEED_ALIASES)
        self.alias_to_mp: Dict[str, str] = {
            a["alias"].strip().lower(): a["mp_id"] for a in self.aliases
        }

    def sync_from_db(self, db) -> None:
        """Load persistent aliases from product_aliases table into lookup index."""
        try:
            from app.models.master_product import ProductAlias
            rows = db.query(ProductAlias).all()
            if not rows:
                return
            for row in rows:
                a_clean = row.alias.strip().lower()
                self.alias_to_mp[a_clean] = row.master_product_id
            seen = {a["alias"].strip().lower() for a in self.aliases}
            for row in rows:
                a_clean = row.alias.strip().lower()
                if a_clean not in seen:
                    self.aliases.append({
                        "alias": row.alias,
                        "mp_id": row.master_product_id,
                        "lang": row.language,
                    })
                    seen.add(a_clean)
        except Exception:
            pass

    def add_alias(self, alias: str, mp_id: str, lang: str = "en", db=None) -> Dict[str, Any]:
        """Add or update an alias and persist to PostgreSQL when a session is provided."""
        alias_clean = alias.strip().lower()
        self.alias_to_mp[alias_clean] = mp_id

        if db is not None:
            from app.models.master_product import ProductAlias
            import uuid
            existing = db.query(ProductAlias).filter(ProductAlias.alias == alias_clean).first()
            if existing:
                existing.master_product_id = mp_id
                existing.language = lang
            else:
                db.add(ProductAlias(
                    id=f"alias_{uuid.uuid4().hex[:8]}",
                    master_product_id=mp_id,
                    alias=alias_clean,
                    language=lang,
                ))
            db.commit()

        for item in self.aliases:
            if item["alias"].strip().lower() == alias_clean:
                item["mp_id"] = mp_id
                item["lang"] = lang
                return item

        new_entry = {
            "alias": alias.strip(),
            "mp_id": mp_id,
            "lang": lang,
        }
        self.aliases.append(new_entry)
        return new_entry

    def get_all(self) -> List[Dict[str, str]]:
        return list(self.aliases)

    def lookup(self, term: str) -> Optional[str]:
        """Exact case-insensitive match."""
        return self.alias_to_mp.get(term.strip().lower())

    def match_in_text(self, text: str) -> List[Tuple[str, str, int]]:
        """
        Finds all matching aliases inside an utterance.
        Returns list of (alias, mp_id, match_length) sorted by match length descending.
        """
        text_lower = text.lower()
        matches = []
        for alias, mp_id in self.alias_to_mp.items():
            if len(alias) < 2:
                continue
            if alias.isascii():
                pattern = r'(?:\b|^)' + re.escape(alias) + r'(?:\b|$)'
                if re.search(pattern, text_lower):
                    matches.append((alias, mp_id, len(alias)))
            else:
                if alias in text_lower:
                    matches.append((alias, mp_id, len(alias)))
        # Sort by match length so longer/more specific phrases take precedence (e.g. "sona masoori" over "rice")
        matches.sort(key=lambda x: x[2], reverse=True)
        return matches

# Singleton instance
alias_registry = AliasRegistry()
