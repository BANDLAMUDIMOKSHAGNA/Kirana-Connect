from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Float, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Shop(Base):
    __tablename__ = "shops"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    owner_name: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    address: Mapped[str] = mapped_column(Text, nullable=False)
    town: Mapped[str] = mapped_column(String(100), nullable=False, default="Guntur", index=True)
    category: Mapped[str] = mapped_column(String(120), nullable=False, default="Kirana & General Provisions")
    distance_km: Mapped[float] = mapped_column(Float, nullable=False, default=1.2)
    is_open: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    rating: Mapped[float] = mapped_column(Float, nullable=False, default=4.5)
    total_reviews: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    image_url: Mapped[str] = mapped_column(Text, nullable=False, default="")
    upi_id: Mapped[str] = mapped_column(String(120), nullable=False, default="")
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="pending", index=True)
    approved: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    min_order: Mapped[float] = mapped_column(Float, nullable=False, default=100.0)
    delivery_fee: Mapped[float] = mapped_column(Float, nullable=False, default=25.0)
    free_delivery_above: Mapped[float] = mapped_column(Float, nullable=False, default=500.0)
    delivery_time: Mapped[str] = mapped_column(String(50), nullable=False, default="25-35 mins")
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    inventory_items = relationship("ShopInventory", back_populates="shop", cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="shop")
    custom_requests = relationship("CustomProductRequest", back_populates="shop", cascade="all, delete-orphan")
