from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.config import settings
from app.database import check_db_connection, get_db, SessionLocal
from app.models.master_product import MasterProduct
from app.models.product_variant import ProductVariant
from app.models.shop import Shop
from app.models.shop_inventory import ShopInventory
from app.routers import (
    admin,
    auth,
    cart,
    catalog,
    inventory,
    orders,
    products,
    shops,
    voice,
    voice_agent,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Verify database connectivity on startup (never drop/recreate tables!)
    ok, dialect, detail = check_db_connection()
    if ok:
        print(f"[Kirana Connect] Database connected ({dialect}).")
        # In local development only, auto-seed if tables already exist (from Alembic) and catalogue is empty
        if not settings.is_production:
            try:
                db = SessionLocal()
                try:
                    mp_count = db.query(func.count(MasterProduct.id)).scalar() or 0
                    if mp_count == 0:
                        from app.database.seed import seed_database
                        seed_database(db)
                finally:
                    db.close()
            except Exception as exc:
                print(f"[Kirana Connect] Startup seed skipped (run 'alembic upgrade head' if tables do not exist): {exc}")
    else:
        print(f"[Kirana Connect] WARNING: Database connectivity check failed ({dialect}): {detail}")
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Multilingual Voice-First Hyperlocal Kirana Marketplace API backed by Supabase PostgreSQL.",
    lifespan=lifespan,
)

# CORS Middleware: permits localhost, configured production origins, and Vercel preview/prod domains
cors_origins = [o.strip() for o in settings.CORS_ORIGINS if o.strip()]
for default_origin in ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:8000", "http://127.0.0.1:8000"]:
    if default_origin not in cors_origins:
        cors_origins.append(default_origin)

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_origin_regex=r"^https:\/\/.*\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Modular Routers
app.include_router(auth.router)
app.include_router(shops.router)
app.include_router(products.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(voice.router)
app.include_router(admin.router)
app.include_router(catalog.router)
app.include_router(inventory.router)
app.include_router(voice_agent.router)


@app.get("/", tags=["System"])
def root():
    return {
        "service": "Kirana Connect API",
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "status": "online",
        "docs_url": "/docs",
        "supported_languages": ["te-IN", "hi-IN", "en-IN"],
    }


@app.get("/health", tags=["System"])
def health_check(db: Session = Depends(get_db)):
    ok, dialect, detail = check_db_connection()
    if not ok:
        raise HTTPException(
            status_code=503,
            detail={"status": "unhealthy", "database": "disconnected", "dialect": dialect, "error": detail},
        )
    return {
        "status": "healthy",
        "database": "connected",
        "dialect": dialect,
        "gemini_ai": "active" if settings.GEMINI_API_KEY else "fallback",
        "active_shops": db.query(func.count(Shop.id)).scalar() or 0,
        "master_catalog_size": db.query(func.count(MasterProduct.id)).scalar() or 0,
        "variants_count": db.query(func.count(ProductVariant.id)).scalar() or 0,
        "shop_inventory_count": db.query(func.count(ShopInventory.id)).scalar() or 0,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
