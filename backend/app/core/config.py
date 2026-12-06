from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Smart Dukaan AI"
    APP_ENV: str = "development"
    API_V1_PREFIX: str = "/api/v1"

    DATABASE_URL: str = "sqlite:///./smart_dukaan.db"
    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""

    FRONTEND_URL: str = "http://localhost:5173"
    AI_PROVIDER: str = ""
    AI_API_KEY: str = ""
    SHOPKEEPER_PIN: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> List[str]:
        configured = [
            item.strip().rstrip("/")
            for item in (self.FRONTEND_URL or "").split(",")
            if item.strip()
        ]
        origins = [
            *configured,
            "http://localhost:5173",
            "http://127.0.0.1:5173",
        ]
        # Preserve order while deduplicating
        return list(dict.fromkeys(o for o in origins if o))


@lru_cache
def get_settings() -> Settings:
    return Settings()
