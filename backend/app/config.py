import os
from pathlib import Path
from urllib.parse import urlparse, parse_qs, urlencode, urlunparse

try:
    from dotenv import load_dotenv
    env_path = Path(__file__).resolve().parent.parent / ".env"
    load_dotenv(dotenv_path=env_path)
except ImportError:
    pass


def normalize_database_url(raw_url: str) -> str:
    """
    Normalize a PostgreSQL / Supabase connection URL for SQLAlchemy + psycopg3.
    - Converts postgres:// or postgresql:// to postgresql+psycopg://
    - Adds sslmode=require for Supabase hosts if sslmode is not already specified
    """
    url = (raw_url or "").strip()
    if not url:
        return ""

    if url.startswith("postgres://"):
        url = "postgresql+psycopg://" + url[len("postgres://"):]
    elif url.startswith("postgresql://"):
        url = "postgresql+psycopg://" + url[len("postgresql://"):]
    elif url.startswith("postgresql+psycopg2://"):
        url = "postgresql+psycopg://" + url[len("postgresql+psycopg2://"):]

    if url.startswith("postgresql+psycopg://"):
        parsed = urlparse(url)
        host = (parsed.hostname or "").lower()
        query_params = parse_qs(parsed.query)
        if ("supabase.co" in host or "supabase.com" in host) and "sslmode" not in query_params:
            query_params["sslmode"] = ["require"]
            new_query = urlencode(query_params, doseq=True)
            url = urlunparse(parsed._replace(query=new_query))

    return url


class Settings:
    PROJECT_NAME: str = "Kirana Connect API"
    VERSION: str = "2.0.0"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development").strip().lower()
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "8000"))

    # Database Configuration (Supabase PostgreSQL via DATABASE_URL)
    RAW_DATABASE_URL: str = os.getenv("DATABASE_URL", "")
    DATABASE_URL: str = normalize_database_url(RAW_DATABASE_URL)

    # Optional Supabase Project API Metadata (Backend-only)
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")

    # JWT & Security Configuration
    SECRET_KEY: str = os.getenv("SECRET_KEY", "")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))
    JWT_ALGORITHM: str = "HS256"

    # Seeding flags (never auto-create weak demo passwords in production unless explicitly requested)
    SEED_DEMO_USERS: bool = os.getenv("SEED_DEMO_USERS", "").strip().lower() in ("1", "true", "yes")

    # CORS Origins
    CORS_ORIGINS: list[str] = [
        origin.strip() for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000,http://localhost:8000"
        ).split(",") if origin.strip()
    ]

    # Gemini AI
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")

    # Wispr Flow Voice Interface API
    WISPR_FLOW_API_KEY: str = os.getenv("WISPR_FLOW_API_KEY", "")
    WISPR_FLOW_API_URL: str = os.getenv(
        "WISPR_FLOW_API_URL",
        "https://platform-api.wisprflow.ai/api/v1/dash/api"
    )

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT in ("production", "prod")

    @property
    def effective_database_url(self) -> str:
        """
        Returns the configured PostgreSQL DATABASE_URL.
        In production, missing DATABASE_URL fails fast with a clear configuration error.
        In local development, falls back to a local SQLite database file only when
        DATABASE_URL is not yet configured so local setup & tests remain runnable.
        """
        if self.DATABASE_URL:
            return self.DATABASE_URL

        if self.is_production:
            raise RuntimeError(
                "CONFIGURATION ERROR: DATABASE_URL is required in production. "
                "Set DATABASE_URL to your Supabase PostgreSQL connection string "
                "(e.g. postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:6543/postgres)."
            )

        dev_db_path = Path(__file__).resolve().parent.parent / "kirana_dev.db"
        return f"sqlite:///{dev_db_path.as_posix()}"

    @property
    def effective_secret_key(self) -> str:
        if self.SECRET_KEY and len(self.SECRET_KEY) >= 16:
            return self.SECRET_KEY
        if self.is_production:
            raise RuntimeError(
                "CONFIGURATION ERROR: SECRET_KEY (at least 16 chars) is required in production."
            )
        return "kirana-connect-dev-only-secret-key-change-in-prod"


settings = Settings()
