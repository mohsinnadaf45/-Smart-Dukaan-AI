from datetime import datetime
from decimal import Decimal
from typing import List
from pydantic import BaseModel, ConfigDict, Field
from app.schemas.product_schema import MoneyDecimal


class PriceUpdateRequest(BaseModel):
    selling_price: Decimal = Field(..., gt=Decimal("0.00"))


class PriceInfoResponse(BaseModel):
    success: bool = True
    product_id: str
    purchase_price: MoneyDecimal
    mrp: MoneyDecimal
    selling_price: MoneyDecimal


class PriceUpdateResponse(BaseModel):
    success: bool = True
    product_id: str
    old_price: MoneyDecimal
    selling_price: MoneyDecimal
    mrp: MoneyDecimal
    changed_at: datetime


class PriceHistoryEntry(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    product_id: str
    old_price: MoneyDecimal
    new_price: MoneyDecimal
    changed_at: datetime


class PriceHistoryEnvelope(BaseModel):
    success: bool = True
    product_id: str
    history: List[PriceHistoryEntry]
