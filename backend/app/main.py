from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import auth, shops, products, cart, orders, voice, admin, catalog, inventory, voice_agent

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Multilingual Voice-First Hyperlocal Kirana Marketplace API connecting neighbourhood grocers with town customers."
)

# CORS Middleware: explicitly permits localhost, custom production domains, and any deployed Vercel domain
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
        "supported_languages": ["te-IN", "hi-IN", "en-IN"]
    }

@app.get("/health", tags=["System"])
def health_check():
    from app.database import db
    return {
        "status": "healthy",
        "gemini_ai": "active",
        "active_shops": len(db.shops),
        "master_catalog_size": len(db.master_products),
        "variants_count": len(db.product_variants),
        "shop_inventory_count": len(db.shop_inventory)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
