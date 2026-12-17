"""
Comprehensive end-to-end integration test suite for Kirana Connect FastAPI backend
backed by SQLAlchemy / Supabase PostgreSQL.
"""
import sys
from pathlib import Path

backend_dir = Path(__file__).resolve().parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from fastapi.testclient import TestClient
from app.main import app
from app.database.session import SessionLocal
from app.database.seed import seed_database

client = TestClient(app)


def _ensure_seeded():
    db = SessionLocal()
    try:
        seed_database(db, include_demo_users=True)
    finally:
        db.close()


def test_1_root_and_health():
    print("Testing 1: Root & Health endpoints...")
    _ensure_seeded()
    resp = client.get("/")
    assert resp.status_code == 200, f"Root returned {resp.status_code}"
    data = resp.json()
    assert data["status"] == "online"
    assert "te-IN" in data["supported_languages"]

    resp_health = client.get("/health")
    assert resp_health.status_code == 200
    assert resp_health.json()["status"] == "healthy"
    assert resp_health.json()["database"] == "connected"
    assert resp_health.json()["master_catalog_size"] >= 300
    print("✓ Root & Health endpoints passed")


def test_2_auth():
    print("Testing 2: Authentication flow (Customer, Shopkeeper, Admin, Password Reset)...")
    resp = client.post("/auth/login", json={"phone_or_email": "9876543210", "password": "password123"})
    assert resp.status_code == 200
    token_data = resp.json()
    assert "access_token" in token_data
    assert token_data["user"]["name"] in ["Rahul Sharma", "Ravi Kumar"]

    resp_sk = client.post("/auth/shopkeeper/login", json={"phone_or_email": "9848012345", "password": "password123"})
    assert resp_sk.status_code == 200
    assert resp_sk.json()["user"]["role"] == "shopkeeper"

    resp_admin = client.post("/auth/admin/login", json={"phone_or_email": "admin@kiranaconnect.in", "password": "admin123"})
    assert resp_admin.status_code == 200
    assert resp_admin.json()["user"]["role"] == "admin"

    resp_non_admin = client.post("/auth/admin/login", json={"phone_or_email": "9876543210", "password": "password123"})
    assert resp_non_admin.status_code == 403

    resp_forgot = client.post("/auth/forgot-password", json={"email_or_phone": "9848012345"})
    assert resp_forgot.status_code == 200
    rst_token = resp_forgot.json()["reset_token"]

    resp_reset = client.post("/auth/reset-password", json={"token": rst_token, "new_password": "newpassword123"})
    assert resp_reset.status_code == 200

    # Restore original password
    rst2 = client.post("/auth/forgot-password", json={"email_or_phone": "9848012345"}).json()["reset_token"]
    assert client.post("/auth/reset-password", json={"token": rst2, "new_password": "password123"}).status_code == 200
    print("✓ Authentication & role-based governance passed")


def test_3_shops():
    print("Testing 3: Shops listing & details...")
    resp = client.get("/shops")
    assert resp.status_code == 200
    shops = resp.json()
    assert len(shops) >= 3
    shop_ids = [s["id"] for s in shops]
    assert "shop_1" in shop_ids
    assert "shop_2" in shop_ids
    assert "shop_3" in shop_ids

    resp_shop1 = client.get("/shops/shop_1")
    assert resp_shop1.status_code == 200
    assert resp_shop1.json()["name"] == "Sri Lakshmi Kirana Store"
    print("✓ Shops listing & details passed")


def test_4_products_and_catalog():
    print("Testing 4: Products catalog & categories...")
    resp = client.get("/products/shop_1")
    assert resp.status_code == 200
    prods = resp.json()
    assert len(prods) >= 50, f"Expected >=50 seeded inventory items for shop_1, got {len(prods)}"

    resp_filtered = client.get("/products/shop_1?category=Rice%20and%20Rice%20Products")
    assert resp_filtered.status_code == 200
    grain_items = resp_filtered.json()
    assert len(grain_items) >= 2
    print("✓ Products catalog passed")


def test_5_shopkeeper_product_update():
    print("Testing 5: Shopkeeper stock and price management...")
    sk_token = client.post("/auth/shopkeeper/login", json={"phone_or_email": "9848012345", "password": "password123"}).json()["access_token"]
    resp = client.put(
        "/products/inv_shop1_var_mp_001_1",
        json={"price": 59.5, "stock_quantity": 380},
        headers={"Authorization": f"Bearer {sk_token}"},
    )
    assert resp.status_code == 200
    updated = resp.json()
    assert updated["price"] == 59.5
    assert updated["stock_quantity"] == 380
    print("✓ Shopkeeper updates passed")


def test_6_cart_calculation_and_single_shop_constraint():
    print("Testing 6: Cart calculation & single-store constraint...")
    cart_payload = {
        "shop_id": "shop_1",
        "items": [
            {"product_id": "inv_shop1_var_mp_001_1", "quantity": 2},
            {"product_id": "inv_shop1_var_mp_002_1", "quantity": 1},
        ],
    }
    resp = client.post("/cart/calculate", json=cart_payload)
    assert resp.status_code == 200
    cart_res = resp.json()
    assert cart_res["can_checkout"] is True
    assert cart_res["subtotal"] > 0

    invalid_cart = {
        "shop_id": "shop_1",
        "items": [
            {"product_id": "inv_shop1_var_mp_001_1", "quantity": 1},
            {"product_id": "inv_shop2_var_mp_011_1", "quantity": 1},
        ],
    }
    resp_invalid = client.post("/cart/calculate", json=invalid_cart)
    assert resp_invalid.status_code == 200
    res_inv = resp_invalid.json()
    assert res_inv["can_checkout"] is False
    assert any("Only single-store carts are allowed" in w for w in res_inv["warnings"])
    print("✓ Cart calculation and single-store constraint enforced")


def test_7_order_placement_and_tracking():
    print("Testing 7: Order placement and status updates...")
    sk_token = client.post("/auth/shopkeeper/login", json={"phone_or_email": "9848012345", "password": "password123"}).json()["access_token"]
    order_payload = {
        "customer_name": "Ravi Kumar",
        "customer_phone": "9876543210",
        "delivery_address": "Flat 302, Sai Residency, Brodipet, Guntur",
        "town": "Guntur",
        "shop_id": "shop_1",
        "items": [
            {
                "product_id": "inv_shop1_var_mp_001_1",
                "product_name": "Sona Masoori Raw Rice (Old Harvest)",
                "quantity": 2,
                "unit_price": 59.5,
                "unit": "kg",
            }
        ],
        "payment_method": "Cash on Delivery",
    }
    resp = client.post("/orders", json=order_payload)
    assert resp.status_code == 200
    order = resp.json()
    order_id = order["id"]
    assert order["status"] == "Order Placed"
    assert order["subtotal"] == 119.0

    resp_update1 = client.patch(
        f"/orders/{order_id}/status",
        json={"status": "Shop Accepted"},
        headers={"Authorization": f"Bearer {sk_token}"},
    )
    assert resp_update1.status_code == 200
    assert resp_update1.json()["status"] == "Shop Accepted"

    resp_update2 = client.patch(
        f"/orders/{order_id}/status",
        json={"status": "Out for Delivery"},
        headers={"Authorization": f"Bearer {sk_token}"},
    )
    assert resp_update2.status_code == 200
    assert resp_update2.json()["status"] == "Out for Delivery"
    assert resp_update2.json()["rider_name"] != ""
    print("✓ Order placement and lifecycle tracking passed")


def test_8_voice_ai_telugu_order():
    print("Testing 8: Multilingual Voice AI processing (Telugu)...")
    voice_req = {
        "text": "నాకు రెండు కిలోల బియ్యం మరియు ఒక లీటర్ నూనె కావాలి",
        "language": "te-IN",
        "shop_id": "shop_1",
    }
    resp = client.post("/voice/process", json=voice_req)
    assert resp.status_code == 200
    data = resp.json()
    assert data["action"] == "add_to_cart"
    assert len(data["matched_items"]) >= 2
    matched_names = [m["product_name"] for m in data["matched_items"]]
    assert any("Rice" in n for n in matched_names)
    assert any("Oil" in n for n in matched_names)
    assert data["calculated_total"] > 0
    assert data["can_add_to_cart"] is True
    print(f"✓ Telugu Voice Assistant parsed: {matched_names}, total: ₹{data['calculated_total']}")


def test_9_voice_ai_english_and_hindi():
    print("Testing 9: Multilingual Voice AI processing (Hindi & English)...")
    resp_hi = client.post("/voice/process", json={
        "text": "मुझे दो किलो चीनी और एक पैकेट चाय चाहिए",
        "language": "hi-IN",
        "shop_id": "shop_1",
    })
    assert resp_hi.status_code == 200
    matched_hi = [m["product_name"] for m in resp_hi.json()["matched_items"]]
    assert any("Sugar" in n for n in matched_hi)

    resp_en = client.post("/voice/process", json={
        "text": "I want 3 kg sona masoori rice and 2 packets of milk",
        "language": "en-IN",
        "shop_id": "shop_1",
    })
    assert resp_en.status_code == 200
    matched_en = [m["product_name"] for m in resp_en.json()["matched_items"]]
    assert any("Rice" in n for n in matched_en)
    assert any("Milk" in n for n in matched_en)
    print("✓ Hindi & English Voice Assistant tests passed")


def test_10_admin_metrics():
    print("Testing 10: Admin dashboard metrics & complaints...")
    admin_token = client.post("/auth/admin/login", json={"phone_or_email": "admin@kiranaconnect.in", "password": "admin123"}).json()["access_token"]
    resp = client.get("/admin/metrics", headers={"Authorization": f"Bearer {admin_token}"})
    assert resp.status_code == 200
    metrics = resp.json()
    assert metrics["platform_gmv"] > 0
    assert metrics["active_shops"] >= 3
    assert metrics["total_orders"] >= 1

    resp_complaints = client.get("/admin/complaints", headers={"Authorization": f"Bearer {admin_token}"})
    assert resp_complaints.status_code == 200
    assert len(resp_complaints.json()) >= 1
    print("✓ Admin metrics & governance passed")


def test_11_voice_providers_and_mixed_language():
    print("Testing 11: Wispr Flow provider status & mixed-language voice shopping...")
    resp_prov = client.get("/voice/providers")
    assert resp_prov.status_code == 200
    provider_ids = [p["id"] for p in resp_prov.json()["providers"]]
    assert "wispr-desktop" in provider_ids
    assert "browser-native" in provider_ids
    assert "wispr-api" in provider_ids

    resp_trans = client.post("/voice/transcribe", json={
        "audio_base64": "UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=",
        "language": "en",
        "shop_id": "shop_1",
    })
    assert resp_trans.status_code == 200
    assert "provider" in resp_trans.json()

    resp_mixed = client.post("/voice/process", json={
        "text": "నాకు two kilos rice and one litre milk కావాలి.",
        "language": "te-IN",
        "shop_id": "shop_1",
    })
    assert resp_mixed.status_code == 200
    data_mixed = resp_mixed.json()
    assert data_mixed["action"] == "add_to_cart"
    matched_names = [m["product_name"] for m in data_mixed["matched_items"]]
    assert any("Rice" in n for n in matched_names)
    assert any("Milk" in n for n in matched_names)
    assert data_mixed["calculated_total"] > 0
    assert data_mixed["can_add_to_cart"] is True
    print(f"✓ Mixed-language Voice Shopping verified: {matched_names}, total: ₹{data_mixed['calculated_total']}")


if __name__ == "__main__":
    print("==================================================")
    print("  KIRANA CONNECT BACKEND TEST SUITE (11 TESTS)    ")
    print("==================================================")
    test_1_root_and_health()
    test_2_auth()
    test_3_shops()
    test_4_products_and_catalog()
    test_5_shopkeeper_product_update()
    test_6_cart_calculation_and_single_shop_constraint()
    test_7_order_placement_and_tracking()
    test_8_voice_ai_telugu_order()
    test_9_voice_ai_english_and_hindi()
    test_10_admin_metrics()
    test_11_voice_providers_and_mixed_language()
    print("==================================================")
    print("  ALL 11 TEST SUITES PASSED FLAWLESSLY!           ")
    print("==================================================")
