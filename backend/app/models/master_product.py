from datetime import datetime, timezone
from sqlalchemy import DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base, StringListType


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class MasterProduct(Base):
    __tablename__ = "master_products"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    english_name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    category_id: Mapped[str] = mapped_column(
        String(50), ForeignKey("categories.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    subcategory: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    brand_id: Mapped[str | None] = mapped_column(
        String(50), ForeignKey("brands.id", ondelete="SET NULL"), nullable=True, index=True
    )
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    image_url: Mapped[str] = mapped_column(Text, nullable=False, default="")
    name_te: Mapped[str | None] = mapped_column(String(255), nullable=True)
    name_hi: Mapped[str | None] = mapped_column(String(255), nullable=True)
    search_aliases: Mapped[list[str]] = mapped_column(StringListType, nullable=False, default=list)
    barcode: Mapped[str | None] = mapped_column(String(100), nullable=True)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="active", index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    category_rel = relationship("Category", back_populates="master_products")
    brand_rel = relationship("Brand", back_populates="master_products")
    variants = relationship("ProductVariant", back_populates="master_product", cascade="all, delete-orphan")
    inventory_entries = relationship("ShopInventory", back_populates="master_product", cascade="all, delete-orphan")
    aliases = relationship("ProductAlias", back_populates="master_product", cascade="all, delete-orphan")


class ProductAlias(Base):
    __tablename__ = "product_aliases"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    master_product_id: Mapped[str] = mapped_column(
        String(50), ForeignKey("master_products.id", ondelete="CASCADE"), nullable=False, index=True
    )
    alias: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    language: Mapped[str] = mapped_column(String(30), nullable=False, default="en")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    master_product = relationship("MasterProduct", back_populates="aliases")
