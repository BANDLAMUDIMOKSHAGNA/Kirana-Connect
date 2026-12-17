from datetime import datetime, timezone
from sqlalchemy import Boolean, CheckConstraint, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class ShopInventory(Base):
    __tablename__ = "shop_inventory"
    __table_args__ = (
        UniqueConstraint("shop_id", "variant_id", name="uq_shop_variant"),
        CheckConstraint("price >= 0", name="ck_shop_inventory_price_non_neg"),
        CheckConstraint("mrp >= 0", name="ck_shop_inventory_mrp_non_neg"),
        CheckConstraint("stock_quantity >= 0", name="ck_shop_inventory_stock_non_neg"),
    )

    id: Mapped[str] = mapped_column(String(120), primary_key=True)
    shop_id: Mapped[str] = mapped_column(
        String(50), ForeignKey("shops.id", ondelete="CASCADE"), nullable=False, index=True
    )
    master_product_id: Mapped[str] = mapped_column(
        String(50), ForeignKey("master_products.id", ondelete="CASCADE"), nullable=False, index=True
    )
    variant_id: Mapped[str] = mapped_column(
        String(50), ForeignKey("product_variants.id", ondelete="CASCADE"), nullable=False, index=True
    )
    price: Mapped[float] = mapped_column(Float, nullable=False)
    mrp: Mapped[float] = mapped_column(Float, nullable=False)
    stock_quantity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    is_available: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True, index=True)
    discount_percent: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    custom_image_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    shop = relationship("Shop", back_populates="inventory_items")
    master_product = relationship("MasterProduct", back_populates="inventory_entries")
    variant = relationship("ProductVariant", back_populates="shop_inventory_items")
