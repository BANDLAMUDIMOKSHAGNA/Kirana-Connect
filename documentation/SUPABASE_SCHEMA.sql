-- =========================================================================
-- Kirana Connect — Production Supabase PostgreSQL Database Schema
-- Multi-tenant hyperlocal grocery marketplace with independent Kirana stores
-- Matches SQLAlchemy ORM & Alembic Migrations 1:1
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. SHOPS TABLE
CREATE TABLE IF NOT EXISTS public.shops (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    owner_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    town VARCHAR(100) NOT NULL DEFAULT 'Guntur',
    category VARCHAR(120) NOT NULL DEFAULT 'Kirana & General Provisions',
    distance_km DOUBLE PRECISION NOT NULL DEFAULT 1.2,
    is_open BOOLEAN NOT NULL DEFAULT TRUE,
    rating DOUBLE PRECISION NOT NULL DEFAULT 4.5,
    total_reviews INTEGER NOT NULL DEFAULT 0,
    image_url TEXT NOT NULL DEFAULT '',
    upi_id VARCHAR(120) NOT NULL DEFAULT '',
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('approved', 'pending', 'rejected', 'suspended')),
    approved BOOLEAN NOT NULL DEFAULT FALSE,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    min_order DOUBLE PRECISION NOT NULL DEFAULT 100.0,
    delivery_fee DOUBLE PRECISION NOT NULL DEFAULT 25.0,
    free_delivery_above DOUBLE PRECISION NOT NULL DEFAULT 500.0,
    delivery_time VARCHAR(50) NOT NULL DEFAULT '25-35 mins',
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_shops_name ON public.shops(name);
CREATE INDEX IF NOT EXISTS ix_shops_phone ON public.shops(phone);
CREATE INDEX IF NOT EXISTS ix_shops_town ON public.shops(town);
CREATE INDEX IF NOT EXISTS ix_shops_status ON public.shops(status);

-- 2. USERS TABLE (Customers, Shopkeepers, Admins)
CREATE TABLE IF NOT EXISTS public.users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'shopkeeper', 'admin')),
    address TEXT,
    town VARCHAR(120) NOT NULL DEFAULT 'Guntur',
    shop_id VARCHAR(50) REFERENCES public.shops(id) ON DELETE SET NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS ix_users_phone ON public.users(phone);
CREATE INDEX IF NOT EXISTS ix_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS ix_users_shop_id ON public.users(shop_id);

-- 3. PASSWORD RESET TOKENS TABLE
CREATE TABLE IF NOT EXISTS public.password_reset_tokens (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    token VARCHAR(64) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_password_reset_tokens_user_id ON public.password_reset_tokens(user_id);
CREATE INDEX IF NOT EXISTS ix_password_reset_tokens_token ON public.password_reset_tokens(token);

-- 4. CUSTOMER ADDRESSES TABLE
CREATE TABLE IF NOT EXISTS public.customer_addresses (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    label VARCHAR(50) NOT NULL DEFAULT 'Home',
    address TEXT NOT NULL,
    town VARCHAR(120) NOT NULL DEFAULT 'Guntur',
    pincode VARCHAR(20),
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_customer_addresses_user_id ON public.customer_addresses(user_id);

-- 5. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    name_te VARCHAR(100),
    name_hi VARCHAR(100),
    icon VARCHAR(20) NOT NULL DEFAULT '🛒',
    color VARCHAR(20) NOT NULL DEFAULT '#F0FDF4',
    description TEXT
);

-- 6. BRANDS TABLE
CREATE TABLE IF NOT EXISTS public.brands (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    logo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_brands_name ON public.brands(name);

-- 7. MASTER PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.master_products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    english_name VARCHAR(255) NOT NULL,
    category_id VARCHAR(50) REFERENCES public.categories(id) ON DELETE RESTRICT NOT NULL,
    subcategory VARCHAR(100),
    brand_id VARCHAR(50) REFERENCES public.brands(id) ON DELETE SET NULL,
    description TEXT,
    image_url TEXT NOT NULL DEFAULT '',
    name_te VARCHAR(255),
    name_hi VARCHAR(255),
    search_aliases TEXT[] NOT NULL DEFAULT '{}',
    barcode VARCHAR(100),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'draft', 'archived')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_master_products_name ON public.master_products(name);
CREATE INDEX IF NOT EXISTS ix_master_products_english_name ON public.master_products(english_name);
CREATE INDEX IF NOT EXISTS ix_master_products_category_id ON public.master_products(category_id);
CREATE INDEX IF NOT EXISTS ix_master_products_subcategory ON public.master_products(subcategory);
CREATE INDEX IF NOT EXISTS ix_master_products_brand_id ON public.master_products(brand_id);
CREATE INDEX IF NOT EXISTS ix_master_products_status ON public.master_products(status);

-- 8. PRODUCT ALIASES TABLE (Multilingual Voice Vocabulary)
CREATE TABLE IF NOT EXISTS public.product_aliases (
    id VARCHAR(64) PRIMARY KEY,
    master_product_id VARCHAR(50) REFERENCES public.master_products(id) ON DELETE CASCADE NOT NULL,
    alias VARCHAR(255) UNIQUE NOT NULL,
    language VARCHAR(30) NOT NULL DEFAULT 'en',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_product_aliases_alias ON public.product_aliases(alias);
CREATE INDEX IF NOT EXISTS ix_product_aliases_master_product_id ON public.product_aliases(master_product_id);

-- 9. PRODUCT VARIANTS TABLE
CREATE TABLE IF NOT EXISTS public.product_variants (
    id VARCHAR(50) PRIMARY KEY,
    master_product_id VARCHAR(50) REFERENCES public.master_products(id) ON DELETE CASCADE NOT NULL,
    variant_name VARCHAR(100) NOT NULL,
    quantity DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    unit VARCHAR(50) NOT NULL DEFAULT 'piece',
    package_type VARCHAR(50) NOT NULL DEFAULT 'Pouch',
    mrp DOUBLE PRECISION NOT NULL DEFAULT 50.0,
    default_price DOUBLE PRECISION NOT NULL DEFAULT 45.0,
    sku VARCHAR(100),
    barcode VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_product_variants_master_product_id ON public.product_variants(master_product_id);

-- 10. SHOP-SPECIFIC INVENTORY TABLE
CREATE TABLE IF NOT EXISTS public.shop_inventory (
    id VARCHAR(120) PRIMARY KEY,
    shop_id VARCHAR(50) REFERENCES public.shops(id) ON DELETE CASCADE NOT NULL,
    master_product_id VARCHAR(50) REFERENCES public.master_products(id) ON DELETE CASCADE NOT NULL,
    variant_id VARCHAR(50) REFERENCES public.product_variants(id) ON DELETE CASCADE NOT NULL,
    price DOUBLE PRECISION NOT NULL CHECK (price >= 0),
    mrp DOUBLE PRECISION NOT NULL CHECK (mrp >= 0),
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    discount_percent DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    custom_image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_shop_variant UNIQUE (shop_id, variant_id)
);
CREATE INDEX IF NOT EXISTS ix_shop_inventory_shop_id ON public.shop_inventory(shop_id);
CREATE INDEX IF NOT EXISTS ix_shop_inventory_master_product_id ON public.shop_inventory(master_product_id);
CREATE INDEX IF NOT EXISTS ix_shop_inventory_variant_id ON public.shop_inventory(variant_id);
CREATE INDEX IF NOT EXISTS ix_shop_inventory_is_available ON public.shop_inventory(is_available);

-- 11. CARTS & CART ITEMS TABLES
CREATE TABLE IF NOT EXISTS public.carts (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) REFERENCES public.users(id) ON DELETE CASCADE,
    session_key VARCHAR(120) UNIQUE,
    shop_id VARCHAR(50) REFERENCES public.shops(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_carts_user_id ON public.carts(user_id);
CREATE INDEX IF NOT EXISTS ix_carts_session_key ON public.carts(session_key);

CREATE TABLE IF NOT EXISTS public.cart_items (
    id SERIAL PRIMARY KEY,
    cart_id VARCHAR(64) REFERENCES public.carts(id) ON DELETE CASCADE NOT NULL,
    inventory_id VARCHAR(120) REFERENCES public.shop_inventory(id) ON DELETE CASCADE NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT uq_cart_inventory UNIQUE (cart_id, inventory_id)
);
CREATE INDEX IF NOT EXISTS ix_cart_items_cart_id ON public.cart_items(cart_id);

-- 12. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
    id VARCHAR(50) PRIMARY KEY,
    shop_id VARCHAR(50) REFERENCES public.shops(id) ON DELETE RESTRICT NOT NULL,
    shop_name VARCHAR(255) NOT NULL,
    customer_id VARCHAR(64) REFERENCES public.users(id) ON DELETE SET NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    delivery_address TEXT NOT NULL,
    town VARCHAR(120) NOT NULL DEFAULT 'Guntur',
    subtotal DOUBLE PRECISION NOT NULL,
    delivery_fee DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    platform_fee DOUBLE PRECISION NOT NULL DEFAULT 5.0,
    discount DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    total DOUBLE PRECISION NOT NULL,
    payment_method VARCHAR(80) NOT NULL DEFAULT 'Cash on Delivery',
    payment_status VARCHAR(30) NOT NULL DEFAULT 'Pending',
    status VARCHAR(40) NOT NULL DEFAULT 'Order Placed',
    status_note TEXT,
    rider_name VARCHAR(100) DEFAULT 'Pending Assignment',
    rider_phone VARCHAR(20) DEFAULT '',
    estimated_delivery VARCHAR(50) DEFAULT '25-35 mins',
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_orders_shop_id ON public.orders(shop_id);
CREATE INDEX IF NOT EXISTS ix_orders_customer_id ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS ix_orders_customer_phone ON public.orders(customer_phone);
CREATE INDEX IF NOT EXISTS ix_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS ix_orders_created_at ON public.orders(created_at);

-- 13. ORDER ITEMS TABLE (Preserves immutable historical snapshots)
CREATE TABLE IF NOT EXISTS public.order_items (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(50) REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    product_id VARCHAR(120) REFERENCES public.shop_inventory(id) ON DELETE SET NULL,
    master_product_id VARCHAR(50) REFERENCES public.master_products(id) ON DELETE SET NULL,
    variant_id VARCHAR(50) REFERENCES public.product_variants(id) ON DELETE SET NULL,
    product_name VARCHAR(255) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit VARCHAR(50) NOT NULL,
    unit_price DOUBLE PRECISION NOT NULL,
    subtotal DOUBLE PRECISION NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_order_items_order_id ON public.order_items(order_id);

-- 14. CUSTOM PRODUCT REQUESTS TABLE
CREATE TABLE IF NOT EXISTS public.custom_product_requests (
    id VARCHAR(50) PRIMARY KEY,
    shop_id VARCHAR(50) REFERENCES public.shops(id) ON DELETE CASCADE NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    subcategory VARCHAR(100),
    brand VARCHAR(100),
    unit VARCHAR(50) NOT NULL DEFAULT 'piece',
    suggested_price DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    notes TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    reviewed_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX IF NOT EXISTS ix_custom_product_requests_shop_id ON public.custom_product_requests(shop_id);
CREATE INDEX IF NOT EXISTS ix_custom_product_requests_status ON public.custom_product_requests(status);

-- 15. COMPLAINTS TABLE
CREATE TABLE IF NOT EXISTS public.complaints (
    id VARCHAR(50) PRIMARY KEY,
    order_id VARCHAR(50),
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20),
    shop_name VARCHAR(255),
    issue TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Open',
    resolution TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES FOR SUPABASE
-- Note: FastAPI backend connects via privileged PostgreSQL role (DATABASE_URL)
-- and enforces JWT + RBAC authorization in application logic.
-- RLS protects Supabase PostgREST (anon / authenticated) from unauthorized access.
-- =========================================================================

ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.master_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_aliases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_product_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

-- Public storefront read-only policies (safe public catalog data only)
DROP POLICY IF EXISTS "Public approved shops are viewable" ON public.shops;
CREATE POLICY "Public approved shops are viewable"
    ON public.shops FOR SELECT
    USING (status = 'approved');

DROP POLICY IF EXISTS "Public categories are viewable" ON public.categories;
CREATE POLICY "Public categories are viewable"
    ON public.categories FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Public brands are viewable" ON public.brands;
CREATE POLICY "Public brands are viewable"
    ON public.brands FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Public active master_products viewable" ON public.master_products;
CREATE POLICY "Public active master_products viewable"
    ON public.master_products FOR SELECT
    USING (status = 'active');

DROP POLICY IF EXISTS "Public product_aliases viewable" ON public.product_aliases;
CREATE POLICY "Public product_aliases viewable"
    ON public.product_aliases FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Public product_variants viewable" ON public.product_variants;
CREATE POLICY "Public product_variants viewable"
    ON public.product_variants FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Public available shop_inventory viewable" ON public.shop_inventory;
CREATE POLICY "Public available shop_inventory viewable"
    ON public.shop_inventory FOR SELECT
    USING (is_available = true);

-- Sensitive tables (users, password_reset_tokens, orders, order_items, carts, cart_items,
-- custom_product_requests, complaints, customer_addresses) have RLS enabled with NO public
-- anon policies, ensuring all mutations & reads must go through the authenticated FastAPI backend.
