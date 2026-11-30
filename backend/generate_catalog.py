"""
Generator script to produce master_products_data.py and master_catalog_sample_300.csv
with 350+ authentic Indian Kirana products across all 22 categories.
"""
import json
import csv
import os

CATEGORIES = [
    {"id": "cat_rice", "name": "Rice and Rice Products", "name_te": "బియ్యం & ఉత్పత్తులు", "name_hi": "चावल और उत्पाद", "icon": "🌾"},
    {"id": "cat_pulses", "name": "Dals and Pulses", "name_te": "పప్పు దినుసులు", "name_hi": "दालें और दलहन", "icon": "🥣"},
    {"id": "cat_flours", "name": "Atta and Flours", "name_te": "పిండి రకాలు", "name_hi": "आटा और मैदा", "icon": "🌾"},
    {"id": "cat_oils", "name": "Edible Oils", "name_te": "వంట నూనెలు", "name_hi": "खाद्य तेल", "icon": "🛢️"},
    {"id": "cat_spices", "name": "Spices and Masalas", "name_te": "మసాలా దినుసులు", "name_hi": "मसाले", "icon": "🌶️"},
    {"id": "cat_sweeteners", "name": "Sugar, Salt and Sweeteners", "name_te": "చక్కెర, ఉప్పు & తీపి", "name_hi": "चीनी, नमक और मीठा", "icon": "🧂"},
    {"id": "cat_dairy", "name": "Dairy and Milk Products", "name_te": "పాల ఉత్పత్తులు", "name_hi": "डेयरी उत्पाद", "icon": "🥛"},
    {"id": "cat_fruits", "name": "Fruits", "name_te": "పండ్లు", "name_hi": "फल", "icon": "🍎"},
    {"id": "cat_vegetables", "name": "Vegetables", "name_te": "కూరగాయలు", "name_hi": "सब्जियां", "icon": "🥦"},
    {"id": "cat_snacks", "name": "Biscuits and Snacks", "name_te": "బిస్కెట్లు & స్నాక్స్", "name_hi": "बिस्कुट और नमकीन", "icon": "🍪"},
    {"id": "cat_chocolates", "name": "Chocolates and Confectionery", "name_te": "చాక్లెట్లు & మిఠాయిలు", "name_hi": "चॉकलेट और कन्फेक्शनरी", "icon": "🍫"},
    {"id": "cat_beverages", "name": "Tea, Coffee and Beverages", "name_te": "టీ, కాఫీ & పానీయాలు", "name_hi": "चाय, कॉफी और पेय", "icon": "☕"},
    {"id": "cat_breakfast", "name": "Breakfast and Bakery Products", "name_te": "టిఫిన్ & బేకరీ", "name_hi": "नाश्ता और बेकरी", "icon": "🍞"},
    {"id": "cat_personal_care", "name": "Personal Care", "name_te": "వ్యక్తిగత సంరక్షణ", "name_hi": "पर्सनल केयर", "icon": "🧴"},
    {"id": "cat_cleaning", "name": "Household Cleaning", "name_te": "ఇంటి పరిశుభ్రత", "name_hi": "सफाई उत्पाद", "icon": "🧼"},
    {"id": "cat_kitchen", "name": "Kitchen Essentials", "name_te": "వంటగది సామాగ్రి", "name_hi": "रसोई आवश्यक सामग्री", "icon": "🍳"},
    {"id": "cat_baby_care", "name": "Baby Care", "name_te": "శిశు సంరక్షణ", "name_hi": "बेबी केयर", "icon": "👶"},
    {"id": "cat_dry_fruits", "name": "Dry Fruits and Nuts", "name_te": "డ్రై ఫ్రూట్స్ & గింజలు", "name_hi": "सूखे मेवे", "icon": "🥜"},
    {"id": "cat_frozen", "name": "Frozen and Ready-to-Cook Products", "name_te": "రెడీ-టు-కుక్ & ఫ్రోజెన్", "name_hi": "रेडी टू कुक", "icon": "❄️"},
    {"id": "cat_pooja", "name": "Pooja Essentials", "name_te": "పూజా సామాగ్రి", "name_hi": "पूजा सामग्री", "icon": "🪔"},
    {"id": "cat_stationery", "name": "Stationery", "name_te": "స్టేషనరీ", "name_hi": "स्टेशनरी", "icon": "✏️"},
    {"id": "cat_essentials", "name": "Other Daily Essentials", "name_te": "ఇతర నిత్యావసరాలు", "name_hi": "अन्य दैनिक आवश्यकताएं", "icon": "📦"}
]

BRANDS = [
    "Tata", "Aashirvaad", "Fortune", "India Gate", "Daawat", "Saffola", "Parle",
    "Britannia", "Amul", "Mother Dairy", "Haldiram's", "ITC", "Colgate", "Surf Excel",
    "Vim", "Dettol", "Dove", "Lux", "Patanjali", "Dabur", "Freedom", "Heritage",
    "Vijaya", "Everest", "MDH", "Catch", "MTR", "Bambino", "Kissan", "Maggi",
    "Brooke Bond", "Nescafe", "Bru", "Kellogg's", "Cadbury", "Harpic", "Lizol",
    "Pampers", "Himalaya", "Happilo", "Cycle", "Classmate", "Duracell", "Local / Unbranded"
]

print("Setup constants done.")
