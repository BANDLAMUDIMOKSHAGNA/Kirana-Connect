"""
SQLAlchemy Engine, Declarative Base, Pooling, and PostgreSQL/Supabase Type Helpers.
"""
import json
from typing import Any, List
from sqlalchemy import create_engine, text, Text
from sqlalchemy.dialects import postgresql
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.types import TypeDecorator

from app.config import settings


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy ORM models."""
    pass


class StringListType(TypeDecorator):
    """
    Stores a Python list of strings as native PostgreSQL TEXT[] (`ARRAY(Text)`)
    when connected to PostgreSQL/Supabase, and falls back to JSON text on SQLite
    during local development/testing.
    """
    impl = Text
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == "postgresql":
            return dialect.type_descriptor(postgresql.ARRAY(Text))
        return dialect.type_descriptor(Text())

    def process_bind_param(self, value: Any, dialect):
        if value is None:
            return [] if dialect.name == "postgresql" else "[]"
        if dialect.name == "postgresql":
            return list(value)
        return json.dumps(list(value), ensure_ascii=False)

    def process_result_value(self, value: Any, dialect) -> List[str]:
        if value is None:
            return []
        if isinstance(value, list):
            return value
        try:
            parsed = json.loads(value)
            return parsed if isinstance(parsed, list) else []
        except Exception:
            return []


def build_engine(database_url: str | None = None):
    url = database_url or settings.effective_database_url
    is_sqlite = url.startswith("sqlite")

    if is_sqlite:
        return create_engine(
            url,
            connect_args={"check_same_thread": False},
            pool_pre_ping=True,
            future=True,
        )

    # PostgreSQL / Supabase connection pooling configuration
    connect_args: dict[str, Any] = {}
    if "pooler.supabase.com" in url or ":6543" in url:
        # Supabase Transaction Pooler (PgBouncer) requires disabling server-side prepared statements in psycopg3
        connect_args["prepare_threshold"] = None

    return create_engine(
        url,
        pool_size=10,
        max_overflow=20,
        pool_timeout=30,
        pool_recycle=300,
        pool_pre_ping=True,
        connect_args=connect_args,
        future=True,
    )


engine = build_engine()


def check_db_connection(target_engine=None) -> tuple[bool, str, str]:
    """
    Verifies database connectivity using SELECT 1.
    Returns (is_connected, dialect_name, detail_message).
    """
    eng = target_engine or engine
    try:
        with eng.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True, eng.dialect.name, "connected"
    except Exception as exc:
        return False, eng.dialect.name, str(exc)


def normalize_shop_id(shop_id: str) -> str:
    """Normalizes shop IDs across frontend ('shop-01') and backend ('shop_1') formats."""
    s = (shop_id or "").strip().lower().replace("-", "_")
    if s.startswith("shop_0") and len(s) > 6:
        s = "shop_" + s[6:]
    return s
