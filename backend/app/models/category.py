from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.connection import Base


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)
    name_te: Mapped[str | None] = mapped_column(String(100), nullable=True)
    name_hi: Mapped[str | None] = mapped_column(String(100), nullable=True)
    icon: Mapped[str] = mapped_column(String(20), nullable=False, default="🛒")
    color: Mapped[str] = mapped_column(String(20), nullable=False, default="#F0FDF4")
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    master_products = relationship("MasterProduct", back_populates="category_rel")
