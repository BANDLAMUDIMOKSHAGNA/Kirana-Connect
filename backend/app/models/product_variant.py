from datetime import datetime, timezone
from sqlalchemy import DateTime, Float, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class ProductVariant(Base):
    __tablename__ = "product_variants"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    master_product_id: Mapped[str] = mapped_column(
        String(50), ForeignKey("master_products.id", ondelete="CASCADE"), nullable=False, index=True
    )
    variant_name: Mapped[str] = mapped_column(String(100), nullable=False)
    quantity: Mapped[float] = mapped_column(Float, nullable=False, default=1.0)
    unit: Mapped[str] = mapped_column(String(50), nullable=False, default="piece")
    package_type: Mapped[str] = mapped_column(String(50), nullable=False, default="Pouch")
    mrp: Mapped[float] = mapped_column(Float, nullable=False, default=50.0)
    default_price: Mapped[float] = mapped_column(Float, nullable=False, default=45.0)
    sku: Mapped[str | None] = mapped_column(String(100), nullable=True)
    barcode: Mapped[str | None] = mapped_column(String(100), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    master_product = relationship("MasterProduct", back_populates="variants")
    shop_inventory_items = relationship("ShopInventory", back_populates="variant", cascade="all, delete-orphan")
