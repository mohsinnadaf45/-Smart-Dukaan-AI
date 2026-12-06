from typing import Optional, Tuple
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from app.models.barcode import Barcode
from app.models.price_history import ScanHistory
from app.models.product import Product


def lookup_barcode(db: Session, barcode_value: str) -> Tuple[bool, Optional[Product]]:
    """
    Search the barcodes table for an active product matching barcode_value
    and record the scan attempt in scan_history.
    """
    clean_value = barcode_value.strip()
    stmt = (
        select(Product)
        .join(Barcode, Product.id == Barcode.product_id)
        .options(selectinload(Product.barcodes))
        .where(
            Barcode.barcode_value == clean_value,
            Product.is_active.is_(True),
        )
    )
    product = db.execute(stmt).scalar_one_or_none()

    scan_record = ScanHistory(
        product_id=product.id if product else None,
        scan_method="barcode",
        scan_status="success" if product else "failure",
        scanned_value=clean_value,
    )
    db.add(scan_record)
    db.commit()

    return (product is not None), product
