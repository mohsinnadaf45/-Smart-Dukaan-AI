from datetime import datetime
from decimal import Decimal
from typing import Annotated, List, Optional
from pydantic import BaseModel, ConfigDict, Field, PlainSerializer, field_validator, model_validator

MoneyDecimal = Annotated[
    Decimal,
    PlainSerializer(lambda v: float(round(v, 2)), return_type=float, when_used="json"),
]


class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    brand: str = Field(..., min_length=1, max_length=120)
    package_size: str = Field(..., min_length=1, max_length=80)
    variant: Optional[str] = Field(default=None, max_length=120)
    is_loose: bool = Field(default=False)
    base_unit: str = Field(default="piece", min_length=1, max_length=20)
    purchase_price: Decimal = Field(default=Decimal("0.00"), ge=Decimal("0.00"))
    mrp: Decimal = Field(..., gt=Decimal("0.00"))
    selling_price: Decimal = Field(..., gt=Decimal("0.00"))
    stock_quantity: int = Field(default=0, ge=0)
    low_stock_threshold: int = Field(default=5, ge=0)
    image_url: Optional[str] = None
    barcode: Optional[str] = Field(default=None, max_length=128)
    barcode_type: str = Field(default="EAN_13", max_length=40)

    @field_validator("name", "brand", "package_size", mode="before")
    @classmethod
    def _strip_required(cls, v: str) -> str:
        if isinstance(v, str):
            v = v.strip()
        if not v:
            raise ValueError("Field cannot be empty.")
        return v

    @field_validator("variant", "barcode", "image_url", mode="before")
    @classmethod
    def _clean_optional(cls, v: Optional[str]) -> Optional[str]:
        if isinstance(v, str):
            stripped = v.strip()
            return stripped or None
        return v

    @model_validator(mode="after")
    def _validate_selling_against_mrp(self):
        if self.selling_price > self.mrp:
            raise ValueError("Selling price cannot exceed MRP.")
        return self


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=255)
    brand: Optional[str] = Field(default=None, min_length=1, max_length=120)
    package_size: Optional[str] = Field(default=None, min_length=1, max_length=80)
    variant: Optional[str] = Field(default=None, max_length=120)
    is_loose: Optional[bool] = None
    base_unit: Optional[str] = Field(default=None, min_length=1, max_length=20)
    purchase_price: Optional[Decimal] = Field(default=None, ge=Decimal("0.00"))
    mrp: Optional[Decimal] = Field(default=None, gt=Decimal("0.00"))
    selling_price: Optional[Decimal] = Field(default=None, gt=Decimal("0.00"))
    stock_quantity: Optional[int] = Field(default=None, ge=0)
    low_stock_threshold: Optional[int] = Field(default=None, ge=0)
    image_url: Optional[str] = None
    barcode: Optional[str] = Field(default=None, max_length=128)
    barcode_type: Optional[str] = Field(default=None, max_length=40)
    is_active: Optional[bool] = None

    @field_validator("name", "brand", "package_size", "variant", "barcode", "image_url", mode="before")
    @classmethod
    def _clean_strings(cls, v: Optional[str]) -> Optional[str]:
        if isinstance(v, str):
            stripped = v.strip()
            return stripped or None
        return v


class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    brand: str
    package_size: str
    variant: Optional[str] = None
    is_loose: bool = False
    base_unit: str = "piece"
    purchase_price: MoneyDecimal
    mrp: MoneyDecimal
    selling_price: MoneyDecimal
    stock_quantity: int
    low_stock_threshold: int = 5
    image_url: Optional[str] = None
    barcode: Optional[str] = None
    barcode_type: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime


class ProductEnvelope(BaseModel):
    success: bool = True
    product: ProductResponse


class ProductListEnvelope(BaseModel):
    success: bool = True
    products: List[ProductResponse]


class StockUpdateRequest(BaseModel):
    stock_quantity: int = Field(..., ge=0)
    low_stock_threshold: Optional[int] = Field(default=None, ge=0)
    reason: Optional[str] = Field(default=None, max_length=120)


class StockHistoryEntry(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    product_id: str
    product_name: Optional[str] = None
    base_unit: Optional[str] = None
    old_stock: int
    new_stock: int
    reason: Optional[str] = None
    changed_at: datetime


class StockUpdateResponse(BaseModel):
    success: bool = True
    product_id: str
    old_stock: int
    stock_quantity: int
    low_stock_threshold: int
    reason: Optional[str] = None
    changed_at: datetime


class StockHistoryEnvelope(BaseModel):
    success: bool = True
    history: List[StockHistoryEntry]


class StockAlertsEnvelope(BaseModel):
    success: bool = True
    out_of_stock: List[ProductResponse]
    low_stock: List[ProductResponse]
