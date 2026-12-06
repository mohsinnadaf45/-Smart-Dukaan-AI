from typing import Optional
from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session
from app.core.security import verify_shopkeeper_pin
from app.database.connection import get_db
from app.schemas.product_schema import (
    ProductCreate,
    ProductEnvelope,
    ProductListEnvelope,
    ProductResponse,
    ProductUpdate,
    StockAlertsEnvelope,
    StockHistoryEnvelope,
    StockHistoryEntry,
    StockUpdateRequest,
    StockUpdateResponse,
)
from app.services import product_service

router = APIRouter(prefix="/products", tags=["Products"])


@router.post(
    "",
    response_model=ProductEnvelope,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(verify_shopkeeper_pin)],
)
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    product = product_service.create_product(db, payload)
    return ProductEnvelope(success=True, product=ProductResponse.model_validate(product))


@router.get("", response_model=ProductListEnvelope)
def get_products(
    include_inactive: bool = Query(default=False),
    is_loose: Optional[bool] = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=200, ge=1, le=500),
    db: Session = Depends(get_db),
):
    products = product_service.list_products(
        db, include_inactive=include_inactive, is_loose=is_loose, skip=skip, limit=limit
    )
    return ProductListEnvelope(
        success=True,
        products=[ProductResponse.model_validate(p) for p in products],
    )


# Defined before /{product_id} to avoid dynamic-route conflicts
@router.get("/search", response_model=ProductListEnvelope)
def search_products(
    q: str = Query(default="", description="Search by name, brand, size, or barcode"),
    db: Session = Depends(get_db),
):
    products = product_service.search_products(db, q)
    return ProductListEnvelope(
        success=True,
        products=[ProductResponse.model_validate(p) for p in products],
    )


@router.get("/stock/alerts", response_model=StockAlertsEnvelope)
def get_stock_alerts(db: Session = Depends(get_db)):
    out_of_stock, low_stock = product_service.get_stock_alerts(db)
    return StockAlertsEnvelope(
        success=True,
        out_of_stock=[ProductResponse.model_validate(p) for p in out_of_stock],
        low_stock=[ProductResponse.model_validate(p) for p in low_stock],
    )


@router.get("/{product_id}", response_model=ProductEnvelope)
def get_product_details(product_id: str, db: Session = Depends(get_db)):
    product = product_service.get_product_by_id(db, product_id)
    return ProductEnvelope(success=True, product=ProductResponse.model_validate(product))


@router.put(
    "/{product_id}",
    response_model=ProductEnvelope,
    dependencies=[Depends(verify_shopkeeper_pin)],
)
def update_product(
    product_id: str,
    payload: ProductUpdate,
    db: Session = Depends(get_db),
):
    product = product_service.update_product(db, product_id, payload)
    return ProductEnvelope(success=True, product=ProductResponse.model_validate(product))


@router.put(
    "/{product_id}/stock",
    response_model=StockUpdateResponse,
    dependencies=[Depends(verify_shopkeeper_pin)],
)
def update_product_stock(
    product_id: str,
    payload: StockUpdateRequest,
    db: Session = Depends(get_db),
):
    product, old_stock, entry = product_service.update_product_stock(
        db,
        product_id=product_id,
        stock_quantity=payload.stock_quantity,
        low_stock_threshold=payload.low_stock_threshold,
        reason=payload.reason,
    )
    return StockUpdateResponse(
        success=True,
        product_id=product.id,
        old_stock=old_stock,
        stock_quantity=product.stock_quantity,
        low_stock_threshold=product.low_stock_threshold,
        reason=entry.reason,
        changed_at=entry.changed_at,
    )


@router.get("/{product_id}/stock-history", response_model=StockHistoryEnvelope)
def get_product_stock_history(product_id: str, db: Session = Depends(get_db)):
    rows = product_service.get_product_stock_history(db, product_id)
    return StockHistoryEnvelope(
        success=True,
        history=[
            StockHistoryEntry(
                id=row.id,
                product_id=row.product_id,
                product_name=row.product.name if row.product else None,
                base_unit=row.product.base_unit if row.product else None,
                old_stock=row.old_stock,
                new_stock=row.new_stock,
                reason=row.reason,
                changed_at=row.changed_at,
            )
            for row in rows
        ],
    )


@router.delete(
    "/{product_id}",
    dependencies=[Depends(verify_shopkeeper_pin)],
)
def deactivate_product(product_id: str, db: Session = Depends(get_db)):
    product_service.deactivate_product(db, product_id)
    return {"success": True, "message": "Product deactivated."}
