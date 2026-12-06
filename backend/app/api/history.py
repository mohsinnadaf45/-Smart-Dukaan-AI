from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from app.database.connection import get_db
from app.models.price_history import ScanHistory, StockHistory
from app.schemas.product_schema import StockHistoryEntry, StockHistoryEnvelope
from app.schemas.scanner_schema import ScanHistoryEntry, ScanHistoryEnvelope

router = APIRouter(prefix="/history", tags=["History"])


@router.get("/scans", response_model=ScanHistoryEnvelope)
def get_scan_history(
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    stmt = (
        select(ScanHistory)
        .options(selectinload(ScanHistory.product))
        .order_by(ScanHistory.scanned_at.desc())
        .limit(limit)
    )
    rows = list(db.execute(stmt).scalars().all())
    entries = [
        ScanHistoryEntry(
            id=row.id,
            product_id=row.product_id,
            product_name=row.product.name if row.product else row.scanned_value,
            scan_method=row.scan_method,
            scan_status=row.scan_status,
            scanned_value=row.scanned_value,
            scanned_at=row.scanned_at,
        )
        for row in rows
    ]
    return ScanHistoryEnvelope(success=True, scans=entries)


@router.get("/stock", response_model=StockHistoryEnvelope)
def get_stock_history(
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    stmt = (
        select(StockHistory)
        .options(selectinload(StockHistory.product))
        .order_by(StockHistory.changed_at.desc())
        .limit(limit)
    )
    rows = list(db.execute(stmt).scalars().all())
    entries = [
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
    ]
    return StockHistoryEnvelope(success=True, history=entries)
