# -*- coding: utf-8 -*-
"""
Full Master Catalogue Generator for Kirana Connect (350+ products across 22 categories).
Outputs:
1. backend/app/data/master_products_data.py
2. backend/app/data/master_catalog_sample_300.csv
"""
import os
import json
import csv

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
    {"id": "b_tata", "name": "Tata", "description": "Tata Consumer Products and Groceries"},
    {"id": "b_aashirvaad", "name": "Aashirvaad", "description": "ITC Aashirvaad Flours and Staples"},
    {"id": "b_fortune", "name": "Fortune", "description": "Adani Wilmar Fortune Edible Oils and Staples"},
    {"id": "b_indiagate", "name": "India Gate", "description": "Premium Basmati and Special Rice"},
    {"id": "b_daawat", "name": "Daawat", "description": "Finest Basmati Rice Variety"},
    {"id": "b_saffola", "name": "Saffola", "description": "Marico Saffola Healthy Blended Oils and Oats"},
    {"id": "b_parle", "name": "Parle", "description": "Parle Biscuits, Confectionery and Snacks"},
    {"id": "b_britannia", "name": "Britannia", "description": "Britannia Biscuits, Breads and Dairy"},
    {"id": "b_amul", "name": "Amul", "description": "The Taste of India Dairy Products"},
    {"id": "b_motherdairy", "name": "Mother Dairy", "description": "Fresh Milk, Dahi, Paneer and Safal"},
    {"id": "b_haldirams", "name": "Haldiram's", "description": "Traditional Indian Namkeen and Sweets"},
    {"id": "b_itc", "name": "ITC", "description": "ITC Sunfeast, Bingo, Dark Fantasy"},
    {"id": "b_colgate", "name": "Colgate", "description": "Colgate-Palmolive Oral Care"},
    {"id": "b_surfexcel", "name": "Surf Excel", "description": "Unilever Premium Fabric Wash"},
    {"id": "b_vim", "name": "Vim", "description": "Dishwashing Bars and Concentrated Gels"},
    {"id": "b_dettol", "name": "Dettol", "description": "Reckitt Antiseptic Soaps and Cleaners"},
    {"id": "b_dove", "name": "Dove", "description": "Moisturising Beauty Bars and Haircare"},
    {"id": "b_lux", "name": "Lux", "description": "Fragrant Beauty Soaps"},
    {"id": "b_patanjali", "name": "Patanjali", "description": "Ayurvedic Staples, Ghee and Honey"},
    {"id": "b_dabur", "name": "Dabur", "description": "Natural Healthcare, Honey and Hair Oils"},
    {"id": "b_freedom", "name": "Freedom", "description": "Refined Sunflower and Mustard Oils"},
    {"id": "b_heritage", "name": "Heritage", "description": "Heritage Foods Milk, Ghee and Curd"},
    {"id": "b_vijaya", "name": "Vijaya", "description": "AP/Telangana State Dairy Products"},
    {"id": "b_everest", "name": "Everest", "description": "Pure Spices and Blended Masalas"},
    {"id": "b_mdh", "name": "MDH", "description": "Traditional North & South Indian Spices"},
    {"id": "b_catch", "name": "Catch", "description": "Catch Spices and Sprinklers"},
    {"id": "b_mtr", "name": "MTR", "description": "Authentic South Indian Breakfast and Masalas"},
    {"id": "b_bambino", "name": "Bambino", "description": "Vermicelli, Pasta and Macaroni"},
    {"id": "b_kissan", "name": "Kissan", "description": "Jams, Ketchups and Sauces"},
    {"id": "b_maggi", "name": "Maggi", "description": "Nestle Maggi Noodles and Sauces"},
    {"id": "b_brookebond", "name": "Brooke Bond", "description": "Red Label and Taj Mahal Teas"},
    {"id": "b_nescafe", "name": "Nescafe", "description": "Nestle Instant Coffee"},
    {"id": "b_bru", "name": "Bru", "description": "Bru Coffee and Chicory Blend"},
    {"id": "b_kelloggs", "name": "Kellogg's", "description": "Corn Flakes, Chocos and Muesli"},
    {"id": "b_cadbury", "name": "Cadbury", "description": "Mondelez Dairy Milk, Bournvita, 5 Star"},
    {"id": "b_harpic", "name": "Harpic", "description": "Disinfectant Toilet and Bathroom Cleaner"},
    {"id": "b_lizol", "name": "Lizol", "description": "Surface Disinfectant Floor Cleaner"},
    {"id": "b_pampers", "name": "Pampers", "description": "P&G Diapers and Baby Hygiene"},
    {"id": "b_himalaya", "name": "Himalaya", "description": "Ayurvedic Baby and Personal Care"},
    {"id": "b_happilo", "name": "Happilo", "description": "Premium Dry Fruits and Healthy Seeds"},
    {"id": "b_cycle", "name": "Cycle", "description": "Pure Agarbathies and Pooja Items"},
    {"id": "b_classmate", "name": "Classmate", "description": "Notebooks and Student Stationery"},
    {"id": "b_duracell", "name": "Duracell", "description": "Alkaline Long-Lasting Batteries"},
    {"id": "b_local", "name": "Local / Unbranded", "description": "Direct Mill & Farm Fresh Provisions"}
]

print("Loaded categories and brands:", len(CATEGORIES), len(BRANDS))
