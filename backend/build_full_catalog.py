# -*- coding: utf-8 -*-
"""
Build full master catalogue and CSV dataset.
Generates:
- backend/app/data/master_products_data.py
- backend/app/data/master_catalog_sample_300.csv
- documentation/master_catalog_sample_300.csv
"""
import os
import sys
import json
import csv
from catalog_specs_part1 import PART_1_PRODUCTS
from catalog_specs_part2 import PART_2_PRODUCTS

ALL_SPECS = PART_1_PRODUCTS + PART_2_PRODUCTS
print(f"Total master product specifications: {len(ALL_SPECS)}")
assert len(ALL_SPECS) >= 300, f"Expected at least 300 master products, got {len(ALL_SPECS)}"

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

cat_id_to_name = {c["id"]: c["name"] for c in CATEGORIES}

# Extract unique brands
unique_brands = sorted(list(set(item[4] for item in ALL_SPECS)))
BRANDS = [{"id": f"brand_{idx+1}", "name": b, "description": f"Brand {b}"} for idx, b in enumerate(unique_brands)]
brand_name_to_id = {b["name"]: b["id"] for b in BRANDS}

MASTER_PRODUCTS = []
PRODUCT_VARIANTS = []
CSV_ROWS = []

for idx, spec in enumerate(ALL_SPECS):
    mp_id = f"mp_{idx+1:03d}"
    suffix, name, cat_id, subcat, brand_name, desc, name_te, name_hi, aliases, img_url, variants = spec
    cat_name = cat_id_to_name.get(cat_id, "Groceries")
    brand_id = brand_name_to_id.get(brand_name, "brand_local")
    
    mp_record = {
        "id": mp_id,
        "name": name,
        "english_name": name,
        "category_id": cat_id,
        "category": cat_name,
        "subcategory": subcat,
        "brand_id": brand_id,
        "brand": brand_name,
        "description": desc,
        "image_url": img_url,
        "name_te": name_te,
        "name_hi": name_hi,
        "search_aliases": aliases + [name.lower(), brand_name.lower(), subcat.lower()],
        "status": "active",
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z"
    }
    MASTER_PRODUCTS.append(mp_record)
    
    # Process variants
    for v_idx, var in enumerate(variants):
        var_name, qty, unit, pkg, mrp, def_price = var
        var_id = f"var_{mp_id}_{v_idx+1}"
        var_record = {
            "id": var_id,
            "master_product_id": mp_id,
            "variant_name": var_name,
            "quantity": qty,
            "unit": unit,
            "package_type": pkg,
            "mrp": float(mrp),
            "default_price": float(def_price),
            "sku": f"SKU-{mp_id.upper()}-{v_idx+1}",
            "barcode": f"890{idx+1:04d}{v_idx+1:02d}"
        }
        PRODUCT_VARIANTS.append(var_record)
        
        # Primary variant for CSV (or all variants)
        if v_idx == 0:
            CSV_ROWS.append({
                "product_name": name,
                "category": cat_name,
                "subcategory": subcat,
                "brand": brand_name,
                "description": desc,
                "english_name": name,
                "telugu_name": name_te,
                "hindi_name": name_hi,
                "variant_name": var_name,
                "quantity": qty,
                "unit": unit,
                "image_url": img_url
            })

print(f"Generated {len(MASTER_PRODUCTS)} master products, {len(PRODUCT_VARIANTS)} variants, {len(CSV_ROWS)} CSV rows.")

# Write master_products_data.py
out_py = os.path.join(os.path.dirname(__file__), "app", "data", "master_products_data.py")
os.makedirs(os.path.dirname(out_py), exist_ok=True)
with open(out_py, "w", encoding="utf-8") as f:
    f.write("# -*- coding: utf-8 -*-\n")
    f.write('"""Master Products Dataset with 300+ Indian Kirana Products."""\n\n')
    f.write(f"CATEGORIES = {json.dumps(CATEGORIES, ensure_ascii=False, indent=2)}\n\n")
    f.write(f"BRANDS = {json.dumps(BRANDS, ensure_ascii=False, indent=2)}\n\n")
    f.write(f"MASTER_PRODUCTS = {json.dumps(MASTER_PRODUCTS, ensure_ascii=False, indent=2)}\n\n")
    f.write(f"PRODUCT_VARIANTS = {json.dumps(PRODUCT_VARIANTS, ensure_ascii=False, indent=2)}\n")

print(f"Wrote master_products_data.py ({os.path.getsize(out_py)} bytes)")

# Write CSV files
csv_fields = [
    "product_name", "category", "subcategory", "brand", "description",
    "english_name", "telugu_name", "hindi_name", "variant_name", "quantity", "unit", "image_url"
]

csv_path_data = os.path.join(os.path.dirname(__file__), "app", "data", "master_catalog_sample_300.csv")
with open(csv_path_data, "w", encoding="utf-8", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=csv_fields)
    writer.writeheader()
    writer.writerows(CSV_ROWS)

print(f"Wrote {csv_path_data} ({len(CSV_ROWS)} rows)")

doc_dir = os.path.join(os.path.dirname(__file__), "..", "documentation")
if os.path.exists(doc_dir):
    csv_path_doc = os.path.join(doc_dir, "master_catalog_sample_300.csv")
    with open(csv_path_doc, "w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=csv_fields)
        writer.writeheader()
        writer.writerows(CSV_ROWS)
    print(f"Wrote {csv_path_doc}")
