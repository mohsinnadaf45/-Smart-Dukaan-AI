from datetime import datetime, timedelta, timezone
from decimal import Decimal
from typing import List, Optional, Tuple
from fastapi import HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload
from app.models.barcode import Barcode
from app.models.price_history import PriceHistory, StockHistory
from app.models.product import Product
from app.schemas.product_schema import ProductCreate, ProductUpdate


def _next_stock_timestamp(db: Session, product_id: str) -> datetime:
    now = datetime.now(timezone.utc)
    latest = db.execute(
        select(StockHistory.changed_at)
        .where(StockHistory.product_id == product_id)
        .order_by(StockHistory.changed_at.desc())
        .limit(1)
    ).scalar_one_or_none()
    if latest is not None:
        latest_utc = latest.replace(tzinfo=timezone.utc) if latest.tzinfo is None else latest
        if now <= latest_utc:
            return latest_utc + timedelta(milliseconds=1)
    return now


def _default_stock_reason(old_stock: int, new_stock: int) -> str:
    if new_stock == 0:
        return "Stock ended"
    if new_stock > old_stock:
        return "Restocked"
    return "Stock reduced"


def _check_duplicate_barcode(
    db: Session, barcode_value: str, exclude_product_id: Optional[str] = None
) -> None:
    stmt = select(Barcode).where(Barcode.barcode_value == barcode_value)
    existing = db.execute(stmt).scalar_one_or_none()
    if existing and existing.product_id != exclude_product_id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Barcode '{barcode_value}' is already registered to another product.",
        )


def create_product(db: Session, payload: ProductCreate) -> Product:
    """Create a new product and optional unique barcode inside one transaction."""
    if payload.barcode:
        _check_duplicate_barcode(db, payload.barcode)

    product = Product(
        name=payload.name,
        brand=payload.brand,
        package_size=payload.package_size,
        variant=payload.variant,
        is_loose=payload.is_loose,
        base_unit=payload.base_unit or ("kg" if payload.is_loose else "piece"),
        purchase_price=payload.purchase_price,
        mrp=payload.mrp,
        selling_price=payload.selling_price,
        stock_quantity=payload.stock_quantity,
        low_stock_threshold=payload.low_stock_threshold,
        image_url=payload.image_url,
        is_active=True,
    )
    db.add(product)
    db.flush()

    if payload.barcode:
        barcode_entry = Barcode(
            product_id=product.id,
            barcode_value=payload.barcode,
            barcode_type=payload.barcode_type or "EAN_13",
        )
        db.add(barcode_entry)

    db.commit()
    db.refresh(product)
    return product


def list_products(
    db: Session,
    include_inactive: bool = False,
    is_loose: Optional[bool] = None,
    skip: int = 0,
    limit: int = 200,
) -> List[Product]:
    stmt = select(Product).options(selectinload(Product.barcodes))
    if not include_inactive:
        stmt = stmt.where(Product.is_active.is_(True))
    if is_loose is not None:
        stmt = stmt.where(Product.is_loose.is_(is_loose))
    stmt = stmt.order_by(Product.updated_at.desc()).offset(skip).limit(limit)
    return list(db.execute(stmt).scalars().all())


def search_products(db: Session, query: str) -> List[Product]:
    q = (query or "").strip()
    if not q:
        return list_products(db)

    pattern = f"%{q}%"
    stmt = (
        select(Product)
        .outerjoin(Barcode, Product.id == Barcode.product_id)
        .options(selectinload(Product.barcodes))
        .where(
            Product.is_active.is_(True),
            or_(
                Product.name.ilike(pattern),
                Product.brand.ilike(pattern),
                Product.package_size.ilike(pattern),
                Product.variant.ilike(pattern),
                Barcode.barcode_value.ilike(pattern),
            ),
        )
        .distinct()
        .order_by(Product.name.asc())
    )
    return list(db.execute(stmt).scalars().all())


def get_product_by_id(
    db: Session, product_id: str, include_inactive: bool = False
) -> Product:
    stmt = (
        select(Product)
        .options(selectinload(Product.barcodes))
        .where(Product.id == product_id)
    )
    if not include_inactive:
        stmt = stmt.where(Product.is_active.is_(True))

    product = db.execute(stmt).scalar_one_or_none()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )
    return product


def update_product(db: Session, product_id: str, payload: ProductUpdate) -> Product:
    """
    Update product details.
    - Purchase price updates do NOT automatically alter selling price.
    - If selling price is explicitly modified, preserve old selling price in price_history.
    """
    product = get_product_by_id(db, product_id, include_inactive=True)
    update_data = payload.model_dump(exclude_unset=True)

    new_mrp: Decimal = update_data.get("mrp", product.mrp)
    new_selling_price: Decimal = update_data.get("selling_price", product.selling_price)

    if new_selling_price <= Decimal("0.00"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Selling price must be positive.",
        )
    if new_selling_price > new_mrp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Selling price cannot exceed MRP.",
        )

    barcode_value = update_data.pop("barcode", "__UNSET__")
    barcode_type = update_data.pop("barcode_type", None)

    if barcode_value != "__UNSET__":
        if barcode_value:
            _check_duplicate_barcode(db, barcode_value, exclude_product_id=product.id)
            if product.barcodes:
                product.barcodes[0].barcode_value = barcode_value
                if barcode_type:
                    product.barcodes[0].barcode_type = barcode_type
            else:
                db.add(
                    Barcode(
                        product_id=product.id,
                        barcode_value=barcode_value,
                        barcode_type=barcode_type or "EAN_13",
                    )
                )
        else:
            # Clear primary barcode if explicitly set to null/empty
            for bc in list(product.barcodes):
                db.delete(bc)

    old_selling_price = product.selling_price
    selling_price_changed = (
        "selling_price" in update_data and new_selling_price != old_selling_price
    )
    old_stock = product.stock_quantity
    new_stock = update_data.get("stock_quantity", old_stock)
    stock_changed = "stock_quantity" in update_data and new_stock != old_stock

    for field, value in update_data.items():
        setattr(product, field, value)

    if selling_price_changed:
        db.add(
            PriceHistory(
                product_id=product.id,
                old_price=old_selling_price,
                new_price=new_selling_price,
            )
        )

    if stock_changed:
        db.add(
            StockHistory(
                product_id=product.id,
                old_stock=old_stock,
                new_stock=new_stock,
                reason=_default_stock_reason(old_stock, new_stock),
                changed_at=_next_stock_timestamp(db, product.id),
            )
        )

    db.commit()
    db.refresh(product)
    return product


def update_product_stock(
    db: Session,
    product_id: str,
    stock_quantity: int,
    low_stock_threshold: Optional[int] = None,
    reason: Optional[str] = None,
) -> Tuple[Product, int, StockHistory]:
    product = get_product_by_id(db, product_id)
    old_stock = product.stock_quantity
    product.stock_quantity = stock_quantity
    if low_stock_threshold is not None:
        product.low_stock_threshold = low_stock_threshold

    resolved_reason = (reason or "").strip() or _default_stock_reason(
        old_stock, stock_quantity
    )
    history_entry = StockHistory(
        product_id=product.id,
        old_stock=old_stock,
        new_stock=stock_quantity,
        reason=resolved_reason,
        changed_at=_next_stock_timestamp(db, product.id),
    )
    db.add(history_entry)
    db.commit()
    db.refresh(product)
    db.refresh(history_entry)
    return product, old_stock, history_entry


def get_stock_alerts(db: Session) -> Tuple[List[Product], List[Product]]:
    products = list_products(db, include_inactive=False, limit=500)
    out_of_stock = [p for p in products if p.stock_quantity <= 0]
    low_stock = [
        p for p in products if 0 < p.stock_quantity <= (p.low_stock_threshold or 5)
    ]
    return out_of_stock, low_stock


def get_product_stock_history(db: Session, product_id: str) -> List[StockHistory]:
    get_product_by_id(db, product_id, include_inactive=True)
    stmt = (
        select(StockHistory)
        .options(selectinload(StockHistory.product))
        .where(StockHistory.product_id == product_id)
        .order_by(StockHistory.changed_at.desc())
    )
    return list(db.execute(stmt).scalars().all())


def deactivate_product(db: Session, product_id: str) -> None:
    product = get_product_by_id(db, product_id, include_inactive=True)
    product.is_active = False
    db.commit()
