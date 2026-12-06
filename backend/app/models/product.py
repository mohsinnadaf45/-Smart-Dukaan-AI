import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import List, Optional
from sqlalchemy import Boolean, DateTime, Integer, Numeric, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Product(Base):
    __tablename__ = "products"

    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    brand: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    package_size: Mapped[str] = mapped_column(String(80), nullable=False)
    variant: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    is_loose: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    base_unit: Mapped[str] = mapped_column(String(20), nullable=False, default="piece")

    purchase_price: Mapped[Decimal] = mapped_column(
        Numeric(10, 2), nullable=False, default=Decimal("0.00")
    )
    mrp: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    selling_price: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
    stock_quantity: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    low_stock_threshold: Mapped[int] = mapped_column(Integer, nullable=False, default=5)

    image_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=_utc_now
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=_utc_now, onupdate=_utc_now
    )

    barcodes: Mapped[List["Barcode"]] = relationship(
        "Barcode",
        back_populates="product",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    price_history: Mapped[List["PriceHistory"]] = relationship(
        "PriceHistory",
        back_populates="product",
        cascade="all, delete-orphan",
        order_by="desc(PriceHistory.changed_at)",
    )
    scan_history: Mapped[List["ScanHistory"]] = relationship(
        "ScanHistory",
        back_populates="product",
    )
    stock_history: Mapped[List["StockHistory"]] = relationship(
        "StockHistory",
        back_populates="product",
        cascade="all, delete-orphan",
        order_by="desc(StockHistory.changed_at)",
    )

    @property
    def barcode(self) -> Optional[str]:
        return self.barcodes[0].barcode_value if self.barcodes else None

    @property
    def barcode_type(self) -> Optional[str]:
        return self.barcodes[0].barcode_type if self.barcodes else None
