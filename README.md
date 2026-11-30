# Kirana Connect 🛒

> **Connecting neighbourhood Kirana stores with town customers through a multilingual, voice-first hyperlocal marketplace.**

---

## 🌟 Overview

**Kirana Connect** bridges traditional Indian neighbourhood grocers (*Kirana stores*) and town households. It empowers customers to order daily essentials in their native mother tongue (Telugu, Hindi, or English) via **Voice Shopping** powered by Google AI Studio Gemini API, while ensuring:
1. **Single-Store Integrity**: Each cart exclusively contains items from one selected Kirana store.
2. **Deterministic Database Truth**: AI understands customer speech (`{ action: "add_to_cart", items: [...] }`), but **never invents prices or stock**. All prices, discounts, and availability are verified in real time from the database.
3. **Three Specialized Portals**:
   - 🛍️ **Customer Experience** (7 full pages: Home, Shops, Store Catalog, Voice Shopping, Cart, Checkout, Live Order Tracking).
   - 🏪 **Shopkeeper Dashboard** (Order spotlight with Accept/Reject, real-time stock & price editing, sales reporting).
   - 🛡️ **Admin Governance** (Platform GMV, shop registration verification, master order ledger, category taxonomy, complaints desk).

---

## 📁 Repository Structure

```
kirana-connect/
├── backend/
│   ├── app/
│   │   ├── models/            # Relational models
│   │   ├── routers/           # FastAPI modular endpoints
│   │   │   ├── auth.py        # /auth/register, /auth/login, /auth/me
│   │   │   ├── shops.py       # /shops, /shops/{id}
│   │   │   ├── products.py    # /products/{shop_id}, /products
│   │   │   ├── cart.py        # /cart/calculate, /cart/add
│   │   │   ├── orders.py      # /orders, /orders/{id}, /orders/{id}/status
│   │   │   ├── voice.py       # /voice/process (Gemini NLU + Catalog match)
│   │   │   └── admin.py       # /admin/metrics, /admin/shops, /admin/complaints
│   │   ├── schemas/           # Pydantic validation schemas
│   │   ├── services/
│   │   │   ├── gemini_ai.py   # Gemini API client & multilingual NLU parser
│   │   │   ├── catalog_matcher.py # Ambiguity resolution & synonym matching
│   │   │   └── billing.py     # Cart computation & fee rules
│   │   ├── config.py          # Environment settings
│   │   ├── database.py        # In-memory relational store (3 shops, 60 items)
│   │   └── main.py            # FastAPI entry point & CORS
│   ├── test_suite.py          # 10 comprehensive integration test suites
│   ├── requirements.txt       # Python dependencies
│   ├── .env.example           # Configuration template
│   └── .env                   # Active environment keys
│
├── frontend/
│   ├── public/                # Static assets, icons, product images
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx               # Page 1: Customer Homepage
│   │   │   ├── shops/page.tsx         # Page 2: Shop Listing
│   │   │   ├── shops/[id]/page.tsx    # Page 3: Individual Shop Catalog
│   │   │   ├── voice/page.tsx         # Page 4: Voice Shopping Assistant
│   │   │   ├── cart/page.tsx          # Page 5: Shopping Cart
│   │   │   ├── checkout/page.tsx      # Page 6: Checkout & Payment
│   │   │   ├── orders/[id]/page.tsx   # Page 7: Live Order Tracking
│   │   │   ├── shopkeeper/page.tsx    # Shopkeeper Dashboard
│   │   │   ├── admin/page.tsx         # Admin Platform Console
│   │   │   ├── globals.css            # Tailwind styles
│   │   │   └── layout.tsx             # Root layout with Navbar & Footer
│   │   ├── components/                # Reusable UI components
│   │   ├── hooks/                     # Custom React hooks (useCart, useVoice)
│   │   ├── services/                  # api.ts, mockData.ts, voiceService.ts
│   │   └── types/                     # TypeScript interfaces
│   ├── package.json
│   ├── tsconfig.json
│   └── tailwind.config.ts
│
├── documentation/
│   └── SUPABASE_SCHEMA.sql    # PostgreSQL schema with RLS and indexes
│
├── run_backend.bat            # Windows 1-click FastAPI launcher
├── run_frontend.bat           # Windows 1-click Next.js launcher
└── start_all.bat              # 1-click Full-Stack orchestrator
```

---

## ⚡ Quick Start

### Option 1: 1-Click Launchers (Windows)
Double-click:
1. `start_all.bat` (Starts both Backend and Frontend in separate windows)
   - **Frontend**: [http://localhost:3000](http://localhost:3000)
   - **Backend API & Swagger**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### Option 2: Manual Terminal Commands

#### 1. Backend (Python + FastAPI)
```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
To run the automated 10-point test suite:
```powershell
python test_suite.py
```

#### 2. Frontend (Next.js + TypeScript + Tailwind)
```powershell
cd frontend
npm install
npm run dev
```

---

## 🎤 How the Multilingual Voice Shopping Engine Works

1. **Voice Capture**: Customer taps the microphone and speaks in **Telugu**, **Hindi**, or **English**:
   - *Telugu*: `"నాకు రెండు కిలోల బియ్యం మరియు ఒక లీటర్ నూనె కావాలి"`
   - *Hindi*: `"मुझे दो किलो चीनी और एक पैकेट चाय चाहिए"`
   - *English*: `"I need 2 kg rice and 1 litre sunflower oil"`
2. **Speech Recognition**: Transcribed in browser via Web Speech API / Speech Recognition service.
3. **Gemini AI NLU Extraction**: Prompted to extract structured intent:
   ```json
   {
     "action": "add_to_cart",
     "items": [
       { "product_name": "Rice", "quantity": 2, "unit": "kg" },
       { "product_name": "Sunflower Oil", "quantity": 1, "unit": "litre" }
     ]
   }
   ```
4. **Catalog Disambiguation**: Matches against the selected shop's verified catalog (`app/services/catalog_matcher.py`).
   - If ambiguous (e.g. "Rice" matches *Sona Masoori* and *Basmati*), the assistant presents specific options.
5. **Database Pricing Assurance**: Prices and stock are fetched strictly from the database.
6. **Spoken Confirmation**: The assistant speaks back in the customer's language:
   > *"I understood your request: 2 kg Sona Masoori Rice, 1 litre Sunflower Oil. Total from Sri Lakshmi Kirana is ₹254.00. Would you like to add this to your cart?"*

---

## 🔐 Database Schema (Supabase PostgreSQL)
The PostgreSQL DDL is provided at `documentation/SUPABASE_SCHEMA.sql` with tables:
- `shops` (with GPS coordinates, ratings, opening status, UPI ID)
- `categories` (English & Telugu labels)
- `products` (shop-specific catalog, SKU, stock quantity, price, multilingual names)
- `customers` (auth link, addresses, phone numbers)
- `orders` (single-shop reference, lifecycle status, bill breakdown, payment mode)
- `order_items` (line-item snapshots with immutable unit prices)
- `complaints` & `delivery_riders`

---

## 🧪 Verified Test Results
The backend includes an automated test runner `backend/test_suite.py` that verifies:
- ✅ **Test 1**: Root and health status check
- ✅ **Test 2**: Authentication (Registration & Login)
- ✅ **Test 3**: Shops listing & detailed store queries
- ✅ **Test 4**: Product catalogs (20 products verified per store)
- ✅ **Test 5**: Shopkeeper stock and price management
- ✅ **Test 6**: Cart calculation and single-shop boundary enforcement
- ✅ **Test 7**: Order creation and 5-stage status lifecycle updates
- ✅ **Test 8**: Multilingual Telugu Voice Shopping NLU pipeline
- ✅ **Test 9**: Multilingual Hindi & English Voice Shopping NLU pipeline
- ✅ **Test 10**: Admin metrics, GMV aggregation, and complaints governance
