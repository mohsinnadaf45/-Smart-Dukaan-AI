import uuid
from datetime import datetime, timezone
from sqlalchemy import DateTime, ForeignKey, String, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database.base import Base


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Barcode(Base):
    __tablename__ = "barcodes"

    id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    product_id: Mapped[str] = mapped_column(
        Uuid(as_uuid=False),
        ForeignKey("products.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    barcode_value: Mapped[str] = mapped_column(
        String(128), unique=True, nullable=False, index=True
    )
    barcode_type: Mapped[str] = mapped_column(
        String(40), nullable=False, default="EAN_13"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=_utc_now
    )

    product = relationship("Product", back_populates="barcodes")
