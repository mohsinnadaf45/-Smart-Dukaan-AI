from datetime import datetime, timedelta, timezone
from decimal import Decimal
from typing import List
from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models.price_history import PriceHistory
from app.models.product import Product
from app.services.product_service import get_product_by_id


def _next_history_timestamp(db: Session, product_id: str) -> datetime:
    """Ensure strictly monotonic changed_at timestamps even within sub-millisecond updates."""
    now = datetime.now(timezone.utc)
    latest = db.execute(
        select(PriceHistory.changed_at)
        .where(PriceHistory.product_id == product_id)
        .order_by(PriceHistory.changed_at.desc())
        .limit(1)
    ).scalar_one_or_none()
    if latest is not None:
        latest_utc = (
            latest.replace(tzinfo=timezone.utc) if latest.tzinfo is None else latest
        )
        if now <= latest_utc:
            return latest_utc + timedelta(milliseconds=1)
    return now


def get_product_price(db: Session, product_id: str) -> Product:
    return get_product_by_id(db, product_id)


def update_selling_price(
    db: Session, product_id: str, new_selling_price: Decimal
) -> tuple[Product, Decimal, PriceHistory]:
    """
    Validate new selling price against MRP, record old price in price_history,
    and update selling_price atomically inside a single transaction.
    """
    product = get_product_by_id(db, product_id)

    if new_selling_price <= Decimal("0.00"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Selling price must be greater than zero.",
        )

    if new_selling_price > product.mrp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Selling price ({new_selling_price}) cannot exceed MRP ({product.mrp}).",
        )

    old_price = product.selling_price
    history_entry = PriceHistory(
        product_id=product.id,
        old_price=old_price,
        new_price=new_selling_price,
        changed_at=_next_history_timestamp(db, product.id),
    )
    product.selling_price = new_selling_price

    db.add(history_entry)
    db.commit()
    db.refresh(product)
    db.refresh(history_entry)
    return product, old_price, history_entry


def get_price_history(db: Session, product_id: str) -> List[PriceHistory]:
    get_product_by_id(db, product_id, include_inactive=True)
    stmt = (
        select(PriceHistory)
        .where(PriceHistory.product_id == product_id)
        .order_by(PriceHistory.changed_at.desc())
    )
    return list(db.execute(stmt).scalars().all())
