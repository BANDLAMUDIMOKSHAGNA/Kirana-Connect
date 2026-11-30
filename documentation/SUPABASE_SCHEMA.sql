-- =========================================================================
-- Kirana Connect — Supabase PostgreSQL Database Schema
-- Multi-tenant hyperlocal grocery marketplace with independent Kirana stores
-- =========================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. SHOPS TABLE
CREATE TABLE IF NOT EXISTS public.shops (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    owner_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    town VARCHAR(100) NOT NULL DEFAULT 'guntur',
    address TEXT NOT NULL,
    distance NUMERIC(4, 2) DEFAULT 1.5,
    distance_text VARCHAR(50) DEFAULT '1.5 km away',
    delivery_time VARCHAR(50) DEFAULT '25-35 mins',
    rating NUMERIC(3, 2) DEFAULT 4.5,
    rating_count INTEGER DEFAULT 100,
    status VARCHAR(20) DEFAULT 'Open' CHECK (status IN ('Open', 'Closed')),
    min_order NUMERIC(10, 2) DEFAULT 100.0,
    delivery_fee NUMERIC(10, 2) DEFAULT 20.0,
    free_delivery_above NUMERIC(10, 2) DEFAULT 300.0,
    image TEXT,
    badge VARCHAR(100) DEFAULT 'Local Store',
    approved BOOLEAN DEFAULT TRUE,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    name_te VARCHAR(100),
    name_hi VARCHAR(100),
    icon VARCHAR(20) DEFAULT '🛍️',
    color VARCHAR(20) DEFAULT '#F0FDF4',
    description TEXT
);

-- 3. PRODUCTS TABLE (Strictly indexed by shop_id for independent inventories)
CREATE TABLE IF NOT EXISTS public.products (
    id VARCHAR(50) PRIMARY KEY,
    shop_id VARCHAR(50) REFERENCES public.shops(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    name_te VARCHAR(255),
    name_hi VARCHAR(255),
    category VARCHAR(50) REFERENCES public.categories(id) ON DELETE SET NULL,
    price NUMERIC(10, 2) NOT NULL,
    mrp NUMERIC(10, 2),
    unit VARCHAR(50) NOT NULL DEFAULT '1 kg',
    stock INTEGER NOT NULL DEFAULT 10,
    in_stock BOOLEAN DEFAULT TRUE,
    image TEXT,
    description TEXT,
    tags TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for high speed shop catalog searches
CREATE INDEX IF NOT EXISTS idx_products_shop_id ON public.products(shop_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);

-- 4. CUSTOMERS TABLE
CREATE TABLE IF NOT EXISTS public.customers (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255),
    address TEXT,
    town VARCHAR(100) DEFAULT 'Guntur',
    status VARCHAR(20) DEFAULT 'Active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
    id VARCHAR(50) PRIMARY KEY,
    shop_id VARCHAR(50) REFERENCES public.shops(id) ON DELETE RESTRICT NOT NULL,
    shop_name VARCHAR(255) NOT NULL,
    customer_id VARCHAR(50) REFERENCES public.customers(id) ON DELETE SET NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    item_total NUMERIC(10, 2) NOT NULL,
    delivery_fee NUMERIC(10, 2) DEFAULT 0.0,
    handling_fee NUMERIC(10, 2) DEFAULT 5.0,
    discount NUMERIC(10, 2) DEFAULT 0.0,
    total_amount NUMERIC(10, 2) NOT NULL,
    payment_method VARCHAR(50) DEFAULT 'Cash on Delivery',
    payment_status VARCHAR(20) DEFAULT 'Pending' CHECK (payment_status IN ('Pending', 'Paid', 'Failed')),
    status VARCHAR(30) DEFAULT 'Order Placed' CHECK (status IN ('Order Placed', 'Shop Accepted', 'Preparing Order', 'Out for Delivery', 'Delivered', 'Rejected')),
    rider_name VARCHAR(100) DEFAULT 'Naveen Kumar',
    rider_phone VARCHAR(20) DEFAULT '+91 99881 22334',
    estimated_delivery VARCHAR(50) DEFAULT '25-35 mins',
    notes TEXT,
    order_time TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(50) REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    product_id VARCHAR(50) REFERENCES public.products(id) ON DELETE SET NULL,
    product_name VARCHAR(255) NOT NULL,
    quantity NUMERIC(6, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL
);

-- Row Level Security (RLS) Enablement
ALTER TABLE public.shops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Public read access policies for storefront
CREATE POLICY "Public shops are viewable by everyone" ON public.shops FOR SELECT USING (true);
CREATE POLICY "Public products are viewable by everyone" ON public.products FOR SELECT USING (true);
CREATE POLICY "Public categories are viewable by everyone" ON public.categories FOR SELECT USING (true);


-- =========================================================================
-- 7. MASTER PRODUCT CATALOGUE EXTENSION (300+ Products & Multi-Tenant Inventory)
-- =========================================================================

-- BRANDS TABLE
CREATE TABLE IF NOT EXISTS public.brands (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    logo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- MASTER PRODUCTS TABLE (Central platform catalogue)
CREATE TABLE IF NOT EXISTS public.master_products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    english_name VARCHAR(255) NOT NULL,
    category_id VARCHAR(50) REFERENCES public.categories(id) ON DELETE RESTRICT NOT NULL,
    subcategory VARCHAR(100),
    brand_id VARCHAR(50) REFERENCES public.brands(id) ON DELETE SET NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    name_te VARCHAR(255),
    name_hi VARCHAR(255),
    search_aliases TEXT[] DEFAULT '{}',
    barcode VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'draft', 'archived')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- PRODUCT VARIANTS TABLE (Multiple packaging sizes per master product)
CREATE TABLE IF NOT EXISTS public.product_variants (
    id VARCHAR(50) PRIMARY KEY,
    master_product_id VARCHAR(50) REFERENCES public.master_products(id) ON DELETE CASCADE NOT NULL,
    variant_name VARCHAR(100) NOT NULL,
    quantity NUMERIC(10, 2) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    package_type VARCHAR(50) DEFAULT 'Pouch',
    mrp NUMERIC(10, 2) NOT NULL,
    default_price NUMERIC(10, 2) NOT NULL,
    sku VARCHAR(100),
    barcode VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- SHOP-SPECIFIC INVENTORY TABLE (Independent price, stock, and availability per shop)
CREATE TABLE IF NOT EXISTS public.shop_inventory (
    id VARCHAR(100) PRIMARY KEY,
    shop_id VARCHAR(50) REFERENCES public.shops(id) ON DELETE CASCADE NOT NULL,
    master_product_id VARCHAR(50) REFERENCES public.master_products(id) ON DELETE CASCADE NOT NULL,
    variant_id VARCHAR(50) REFERENCES public.product_variants(id) ON DELETE CASCADE NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    mrp NUMERIC(10, 2) NOT NULL,
    stock_quantity INTEGER DEFAULT 0 NOT NULL,
    is_available BOOLEAN DEFAULT TRUE NOT NULL,
    discount_percent NUMERIC(5, 2) DEFAULT 0.0,
    custom_image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_shop_variant UNIQUE (shop_id, variant_id)
);

-- CUSTOM PRODUCT REQUESTS TABLE (Shopkeeper submissions for Admin review)
CREATE TABLE IF NOT EXISTS public.custom_product_requests (
    id VARCHAR(50) PRIMARY KEY,
    shop_id VARCHAR(50) REFERENCES public.shops(id) ON DELETE CASCADE NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    subcategory VARCHAR(100),
    brand VARCHAR(100),
    unit VARCHAR(50) DEFAULT 'piece',
    suggested_price NUMERIC(10, 2) DEFAULT 0.0,
    notes TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    reviewed_at TIMESTAMP WITH TIME ZONE
);

-- Additional RLS Policies
ALTER TABLE public.master_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_product_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public master_products viewable by everyone" ON public.master_products FOR SELECT USING (true);
CREATE POLICY "Public product_variants viewable by everyone" ON public.product_variants FOR SELECT USING (true);
CREATE POLICY "Public shop_inventory viewable by everyone" ON public.shop_inventory FOR SELECT USING (true);
