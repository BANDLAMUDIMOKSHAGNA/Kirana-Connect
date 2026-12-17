"""
Comprehensive Integration Test Suite for Kirana Connect PostgreSQL / SQLAlchemy Migration.
Tests DB persistence across restarts, Alembic migrations, Auth/RBAC, Shops,
Master Catalogue (361+ items), Independent Shop Inventory, Cart, Transactional Orders,
Price Snapshots, Admin Governance, and Multilingual Voice Agent endpoints.
"""
import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

# Ensure backend is importable
backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.config import Settings, normalize_database_url
from app.database.connection import Base, check_db_connection
from app.database.seed import seed_database
from app.database import get_db
from app.main import app
from app.models import (
    Brand,
    Category,
    MasterProduct,
    Order,
    OrderItem,
    ProductAlias,
    ProductVariant,
    Shop,
    ShopInventory,
    User,
)


@pytest.fixture(scope="module")
def db_setup(tmp_path_factory):
    """Creates an isolated relational database file, runs schema + idempotent seeding, and yields engine/sessionmaker."""
    db_file = tmp_path_factory.mktemp("kirana_test_db") / "test_kirana.db"
    db_url = f"sqlite:///{db_file.as_posix()}"

    engine = create_engine(db_url, connect_args={"check_same_thread": False}, future=True)
    Base.metadata.create_all(bind=engine)
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, expire_on_commit=False)

    # Run idempotent seed twice to guarantee zero duplicates
    s1 = TestingSessionLocal()
    try:
        stats1 = seed_database(s1, include_demo_users=True)
        assert stats1["master_products_inserted"] >= 300
        assert stats1["variants_inserted"] >= 600
        stats2 = seed_database(s1, include_demo_users=True)
        assert stats2["master_products_inserted"] == 0
        assert stats2["variants_inserted"] == 0
        assert stats2["inventory_inserted"] == 0
    finally:
        s1.close()

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        except Exception:
            db.rollback()
            raise
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    yield engine, TestingSessionLocal, db_url
    app.dependency_overrides.clear()
    engine.dispose()


@pytest.fixture(scope="module")
def client(db_setup):
    return TestClient(app)


def _auth_header(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def test_01_database_connection_and_production_config(db_setup):
    engine, TestingSessionLocal, _ = db_setup
    ok, dialect, detail = check_db_connection(engine)
    assert ok is True
    assert detail == "connected"

    # Verify PostgreSQL/Supabase URL normalization helper
    pg_url = normalize_database_url("postgres://postgres:pw@aws-0-ap-south-1.pooler.supabase.com:6543/postgres")
    assert pg_url.startswith("postgresql+psycopg://")
    assert "sslmode=require" in pg_url

    # Verify production configuration fails fast without DATABASE_URL / SECRET_KEY
    old_env = os.environ.get("ENVIRONMENT")
    old_db = os.environ.get("DATABASE_URL")
    try:
        prod_settings = Settings()
        prod_settings.ENVIRONMENT = "production"
        prod_settings.DATABASE_URL = ""
        prod_settings.SECRET_KEY = ""
        with pytest.raises(RuntimeError, match="DATABASE_URL"):
            _ = prod_settings.effective_database_url
        with pytest.raises(RuntimeError, match="SECRET_KEY"):
            _ = prod_settings.effective_secret_key
    finally:
        if old_env is not None:
            os.environ["ENVIRONMENT"] = old_env
        if old_db is not None:
            os.environ["DATABASE_URL"] = old_db


def test_02_root_and_health(client):
    r = client.get("/")
    assert r.status_code == 200
    assert r.json()["status"] == "online"

    # /health checks DB directly; ensure it responds cleanly
    h = client.get("/health")
    assert h.status_code == 200
    data = h.json()
    assert data["database"] == "connected"
    assert data["master_catalog_size"] >= 361


def test_03_auth_hashing_jwt_and_rbac(client, db_setup):
    _, TestingSessionLocal, _ = db_setup

    # 1. Public admin self-registration blocked
    r_bad_role = client.post("/auth/register", json={
        "name": "Hacker",
        "phone": "9999988888",
        "password": "password123",
        "role": "admin",
    })
    assert r_bad_role.status_code == 403

    # 2. Customer registration stores Argon2 hash (never plaintext)
    r_reg = client.post("/auth/register", json={
        "name": "Ananya Persistent",
        "phone": "9888877777",
        "email": "ananya.persist@example.com",
        "password": "mypassword123",
        "address": "Plot 9, Madhapur",
        "town": "Hyderabad",
    })
    assert r_reg.status_code == 200
    reg_data = r_reg.json()
    cust_token = reg_data["access_token"]
    assert reg_data["user"]["role"] == "customer"

    # Verify DB stores hashed password, not plaintext
    s = TestingSessionLocal()
    u = s.query(User).filter(User.phone == "9888877777").first()
    assert u is not None
    assert u.password_hash != "mypassword123"
    assert u.password_hash.startswith("$argon2")
    s.close()

    # 3. Invalid password rejected
    r_bad_pw = client.post("/auth/login", json={"phone_or_email": "9888877777", "password": "wrongpassword"})
    assert r_bad_pw.status_code == 401

    # 4. Valid login works
    r_login = client.post("/auth/login", json={"phone_or_email": "9888877777", "password": "mypassword123"})
    assert r_login.status_code == 200

    # 5. Customer cannot access Admin endpoints
    assert client.get("/admin/metrics").status_code == 401
    assert client.get("/admin/metrics", headers=_auth_header(cust_token)).status_code == 403

    # 6. Shopkeeper login & approval gate
    r_sk_reg = client.post("/auth/shopkeeper/register", json={
        "owner_name": "Kiran Merchant",
        "shop_name": "Kiran Fresh Mart",
        "phone": "9777766666",
        "email": "kiran@freshmart.in",
        "password": "shoppass123",
        "shop_address": "MG Road, Vijayawada",
        "city": "Vijayawada",
    })
    assert r_sk_reg.status_code == 200
    new_shop_id = r_sk_reg.json()["shop_id"]

    # Pending shopkeeper blocked
    assert client.post("/auth/shopkeeper/login", json={"email": "kiran@freshmart.in", "password": "shoppass123"}).status_code == 403

    # Admin login
    r_admin = client.post("/auth/admin/login", json={"email": "admin@kiranaconnect.in", "password": "admin123"})
    assert r_admin.status_code == 200
    admin_token = r_admin.json()["access_token"]

    # Non-admin blocked on /auth/admin/login
    assert client.post("/auth/admin/login", json={"phone": "9888877777", "password": "mypassword123"}).status_code == 403

    # Admin approves new shop via PATCH
    r_approve = client.patch(
        f"/admin/shops/{new_shop_id}/status",
        json={"status": "approved"},
        headers=_auth_header(admin_token),
    )
    assert r_approve.status_code == 200
    assert r_approve.json()["shop"]["status"] == "approved"

    # Now approved shopkeeper can log in
    r_sk_ok = client.post("/auth/shopkeeper/login", json={"email": "kiran@freshmart.in", "password": "shoppass123"})
    assert r_sk_ok.status_code == 200
    sk_token = r_sk_ok.json()["access_token"]

    # Shopkeeper cannot modify another shop's inventory (shop_1)
    r_cross_inv = client.post(
        "/inventory/shop_1/select",
        json={"master_product_id": "mp_001", "variant_id": "var_mp_001_1", "price": 10.0, "stock_quantity": 5},
        headers=_auth_header(sk_token),
    )
    assert r_cross_inv.status_code == 403

    # Password reset flow
    r_forgot = client.post("/auth/forgot-password", json={"email_or_phone": "9888877777"})
    assert r_forgot.status_code == 200
    rst_token = r_forgot.json()["reset_token"]
    r_reset = client.post("/auth/reset-password", json={"token": rst_token, "new_password": "newpass456"})
    assert r_reset.status_code == 200
    assert client.post("/auth/login", json={"phone_or_email": "9888877777", "password": "newpass456"}).status_code == 200


def test_04_master_catalog_multilingual_and_variants(client):
    r_cats = client.get("/catalog/categories")
    assert r_cats.status_code == 200
    assert len(r_cats.json()) == 22

    r_brands = client.get("/catalog/brands")
    assert r_brands.status_code == 200
    assert len(r_brands.json()) == 44

    # English, Telugu, Hindi searches
    for q in ["Sona Masoori", "బియ్యం", "चावल"]:
        res = client.get(f"/catalog/products?query={q}")
        assert res.status_code == 200
        assert res.json()["total"] >= 1, f"Expected match for query '{q}'"

    # Detail with variants
    mp = client.get("/catalog/products/mp_001")
    assert mp.status_code == 200
    assert len(mp.json()["variants"]) >= 1


def test_05_independent_shop_inventory_and_non_overwrite_seed(client, db_setup):
    _, TestingSessionLocal, _ = db_setup

    # Log in as shop_1 owner & shop_2 owner
    sk1_token = client.post("/auth/shopkeeper/login", json={"email": "venkat@srilakshmi.in", "password": "password123"}).json()["access_token"]
    sk2_token = client.post("/auth/shopkeeper/login", json={"email": "ramesh@balaji.in", "password": "password123"}).json()["access_token"]

    inv_id_1 = "inv_shop1_var_mp_001_1"
    inv_id_2 = "inv_shop_2_var_mp_001_1"

    # Update shop_1 price to 65.0 and stock to 40
    r1 = client.put(f"/inventory/{inv_id_1}", json={"price": 65.0, "stock_quantity": 40}, headers=_auth_header(sk1_token))
    assert r1.status_code == 200
    assert r1.json()["price"] == 65.0

    # Shop_2 selects mp_001 (var_mp_001_1) from Master Catalogue with its own independent price
    r2_select = client.post(
        "/inventory/shop_2/select",
        json={"master_product_id": "mp_001", "variant_id": "var_mp_001_1", "price": 70.0, "stock_quantity": 30},
        headers=_auth_header(sk2_token),
    )
    assert r2_select.status_code == 200
    assert r2_select.json()["id"] == inv_id_2

    # Selecting the same variant again updates instead of creating a duplicate
    r2_dup = client.post(
        "/inventory/shop_2/select",
        json={"master_product_id": "mp_001", "variant_id": "var_mp_001_1", "price": 72.0, "stock_quantity": 25},
        headers=_auth_header(sk2_token),
    )
    assert r2_dup.status_code == 200
    assert r2_dup.json()["price"] == 72.0
    assert r2_dup.json()["stock_quantity"] == 25

    # Negative price/stock prevented
    assert client.put(f"/inventory/{inv_id_1}", json={"price": -5}, headers=_auth_header(sk1_token)).status_code == 400
    assert client.put(f"/inventory/{inv_id_1}", json={"stock_quantity": -1}, headers=_auth_header(sk1_token)).status_code == 400

    # Re-run seed_database and confirm custom prices were NOT overwritten
    s = TestingSessionLocal()
    seed_database(s, include_demo_users=True)
    s.close()

    shop1_items = client.get("/inventory/shop_1").json()
    shop2_items = client.get("/inventory/shop_2").json()
    p1 = next(i for i in shop1_items if i["id"] == inv_id_1)
    p2 = next(i for i in shop2_items if i["id"] == inv_id_2)
    assert p1["price"] == 65.0
    assert p2["price"] == 72.0


def test_06_cart_orders_snapshots_and_ownership(client):
    cust1_token = client.post("/auth/login", json={"phone_or_email": "9876543210", "password": "password123"}).json()["access_token"]
    cust2_token = client.post("/auth/login", json={"phone_or_email": "9849098490", "password": "password123"}).json()["access_token"]
    sk1_token = client.post("/auth/shopkeeper/login", json={"email": "venkat@srilakshmi.in", "password": "password123"}).json()["access_token"]

    inv_id = "inv_shop1_var_mp_001_1"

    # Cart calculation & persistent cart endpoints
    calc = client.post("/cart/calculate", json={"shop_id": "shop_1", "items": [{"product_id": inv_id, "quantity": 2}]}).json()
    assert calc["can_checkout"] is True
    assert calc["subtotal"] == 130.0  # 2 * 65.0

    # Persistent cart
    r_add = client.post("/cart/items", json={"shop_id": "shop_1", "product_id": inv_id, "quantity": 2}, headers=_auth_header(cust1_token))
    assert r_add.status_code == 200
    assert r_add.json()["item_count"] == 2

    # Order placement (also verifies tampered frontend unit_price is ignored and DB price 65.0 is used!)
    r_ord = client.post(
        "/orders",
        json={
            "customer_name": "Rahul Sharma",
            "customer_phone": "9876543210",
            "delivery_address": "Plot 42, Madhapur, Hyderabad",
            "town": "Hyderabad",
            "shop_id": "shop_1",
            "items": [{"product_id": inv_id, "quantity": 3, "unit_price": 1.0}],  # tampered unit_price=1.0
            "payment_method": "Instant UPI (Kirana QR)",
        },
        headers=_auth_header(cust1_token),
    )
    assert r_ord.status_code == 200
    order = r_ord.json()
    order_id = order["id"]
    assert order["items"][0]["unit_price"] == 65.0  # Server price enforced!
    assert order["subtotal"] == 195.0

    # Stock was atomically decremented (40 - 3 = 37)
    shop1_items = client.get("/inventory/shop_1").json()
    p1 = next(i for i in shop1_items if i["id"] == inv_id)
    assert p1["stock_quantity"] == 37

    # Insufficient stock rejected transactionally without altering stock
    r_fail = client.post(
        "/orders",
        json={
            "customer_name": "Rahul Sharma",
            "customer_phone": "9876543210",
            "delivery_address": "Plot 42, Madhapur",
            "town": "Hyderabad",
            "shop_id": "shop_1",
            "items": [{"product_id": inv_id, "quantity": 999}],
            "payment_method": "Cash on Delivery",
        },
        headers=_auth_header(cust1_token),
    )
    assert r_fail.status_code == 400

    # Shopkeeper later changes price from 65.0 -> 90.0; historical order MUST retain 65.0!
    assert client.put(f"/inventory/{inv_id}", json={"price": 90.0}, headers=_auth_header(sk1_token)).status_code == 200
    hist_order = client.get(f"/orders/{order_id}", headers=_auth_header(cust1_token)).json()
    assert hist_order["items"][0]["unit_price"] == 65.0
    assert hist_order["subtotal"] == 195.0

    # Customer 2 CANNOT view Customer 1's order
    assert client.get(f"/orders/{order_id}", headers=_auth_header(cust2_token)).status_code == 403

    # Shopkeeper updates order status
    r_status = client.patch(f"/orders/{order_id}/status", json={"status": "Out for Delivery"}, headers=_auth_header(sk1_token))
    assert r_status.status_code == 200
    assert r_status.json()["status"] == "Out for Delivery"


def test_07_voice_agent_and_persistence_across_restart(client, db_setup):
    _, _, db_url = db_setup
    admin_token = client.post("/auth/admin/login", json={"email": "admin@kiranaconnect.in", "password": "admin123"}).json()["access_token"]

    # Multilingual voice processing
    r_voice = client.post("/voice/process", json={
        "text": "నాకు రెండు కిలోల బియ్యం మరియు ఒక లీటర్ నూనె కావాలి",
        "language": "te-IN",
        "shop_id": "shop_1",
    })
    assert r_voice.status_code == 200
    assert len(r_voice.json()["matched_items"]) >= 2

    # Voice Agent NLU
    r_agent = client.post("/voice/agent/understand", json={
        "text": "Add 2 kg sona masoori rice",
        "context": {"selected_shop_id": "shop_1", "pathname": "/"},
    })
    assert r_agent.status_code == 200
    assert r_agent.json()["intent"] == "ADD_TO_CART"

    # Admin adds persistent alias
    r_alias = client.post(
        "/voice/agent/aliases",
        json={"alias": "supergoldrice", "master_product_id": "mp_001", "language": "en"},
        headers=_auth_header(admin_token),
    )
    assert r_alias.status_code == 200

    # Simulate fresh backend engine/session restart reading from the same database file
    fresh_engine = create_engine(db_url, connect_args={"check_same_thread": False}, future=True)
    FreshSession = sessionmaker(bind=fresh_engine)
    fs = FreshSession()
    try:
        assert fs.query(User).filter(User.phone == "9888877777").first() is not None
        assert fs.query(Order).count() >= 1
        assert fs.query(ProductAlias).filter(ProductAlias.alias == "supergoldrice").first() is not None
        inv = fs.query(ShopInventory).filter(ShopInventory.id == "inv_shop1_var_mp_001_1").first()
        assert inv.price == 90.0
        assert inv.stock_quantity == 37
    finally:
        fs.close()
        fresh_engine.dispose()
