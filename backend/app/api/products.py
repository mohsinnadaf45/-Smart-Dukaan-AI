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


@router.delete(
    "/{product_id}",
    dependencies=[Depends(verify_shopkeeper_pin)],
)
def deactivate_product(product_id: str, db: Session = Depends(get_db)):
    product_service.deactivate_product(db, product_id)
    return {"success": True, "message": "Product deactivated."}
