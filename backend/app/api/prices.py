from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.security import verify_shopkeeper_pin
from app.database.connection import get_db
from app.schemas.price_schema import (
    PriceHistoryEntry,
    PriceHistoryEnvelope,
    PriceInfoResponse,
    PriceUpdateRequest,
    PriceUpdateResponse,
)
from app.services import price_service

router = APIRouter(prefix="/prices", tags=["Prices"])


@router.get("/{product_id}", response_model=PriceInfoResponse)
def get_current_price(product_id: str, db: Session = Depends(get_db)):
    product = price_service.get_product_price(db, product_id)
    return PriceInfoResponse(
        success=True,
        product_id=product.id,
        purchase_price=product.purchase_price,
        mrp=product.mrp,
        selling_price=product.selling_price,
    )


@router.put(
    "/{product_id}",
    response_model=PriceUpdateResponse,
    dependencies=[Depends(verify_shopkeeper_pin)],
)
def update_selling_price(
    product_id: str,
    payload: PriceUpdateRequest,
    db: Session = Depends(get_db),
):
    product, old_price, history_entry = price_service.update_selling_price(
        db, product_id, payload.selling_price
    )
    return PriceUpdateResponse(
        success=True,
        product_id=product.id,
        old_price=old_price,
        selling_price=product.selling_price,
        mrp=product.mrp,
        changed_at=history_entry.changed_at,
    )


@router.get("/{product_id}/history", response_model=PriceHistoryEnvelope)
def get_price_history(product_id: str, db: Session = Depends(get_db)):
    history = price_service.get_price_history(db, product_id)
    return PriceHistoryEnvelope(
        success=True,
        product_id=product_id,
        history=[PriceHistoryEntry.model_validate(entry) for entry in history],
    )
