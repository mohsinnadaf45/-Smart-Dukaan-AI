from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text
from app.api import history, prices, products, scanner
from app.core.config import get_settings
from app.database.base import Base
from app.database.connection import engine
import app.models  # noqa: F401 - ensure all models are registered before create_all

settings = get_settings()


def _ensure_loose_product_columns() -> None:
    """Safely add is_loose and base_unit columns if upgrading an existing database."""
    inspector = inspect(engine)
    if "products" not in inspector.get_table_names():
        return
    existing = {col["name"] for col in inspector.get_columns("products")}
    with engine.begin() as conn:
        if "is_loose" not in existing:
            conn.execute(
                text("ALTER TABLE products ADD COLUMN is_loose BOOLEAN NOT NULL DEFAULT FALSE")
            )
        if "base_unit" not in existing:
            conn.execute(
                text("ALTER TABLE products ADD COLUMN base_unit VARCHAR(20) NOT NULL DEFAULT 'piece'")
            )
        if "low_stock_threshold" not in existing:
            conn.execute(
                text("ALTER TABLE products ADD COLUMN low_stock_threshold INTEGER NOT NULL DEFAULT 5")
            )


@asynccontextmanager
async def lifespan(_app: FastAPI):
    Base.metadata.create_all(bind=engine)
    _ensure_loose_product_columns()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="Backend REST API for Smart Dukaan AI grocery shop assistant.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok", "app": settings.APP_NAME, "env": settings.APP_ENV}


app.include_router(products.router, prefix=settings.API_V1_PREFIX)
app.include_router(scanner.router, prefix=settings.API_V1_PREFIX)
app.include_router(prices.router, prefix=settings.API_V1_PREFIX)
app.include_router(history.router, prefix=settings.API_V1_PREFIX)
