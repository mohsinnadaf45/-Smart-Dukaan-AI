from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field, field_validator
from app.schemas.product_schema import ProductResponse


class BarcodeScanRequest(BaseModel):
    barcode: str = Field(..., min_length=1, max_length=128)

    @field_validator("barcode", mode="before")
    @classmethod
    def _strip_barcode(cls, v: str) -> str:
        if isinstance(v, str):
            v = v.strip()
        if not v:
            raise ValueError("Barcode cannot be empty.")
        return v


class BarcodeScanResponse(BaseModel):
    success: bool
    not_found: bool = False
    barcode: str
    product: Optional[ProductResponse] = None
    message: Optional[str] = None


class RecognitionDetails(BaseModel):
    product_name: str
    brand: str
    package_size: Optional[str] = None
    variant: Optional[str] = None
    confidence: float = Field(..., ge=0.0, le=1.0)


class ImageScanResponse(BaseModel):
    success: bool
    recognition: Optional[RecognitionDetails] = None
    confidence: float = Field(default=0.0, ge=0.0, le=1.0)
    candidates: List[ProductResponse] = []
    needs_confirmation: bool = True
    low_confidence: bool = False
    message: Optional[str] = None


class ScanHistoryEntry(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    product_id: Optional[str] = None
    product_name: Optional[str] = None
    scan_method: str
    scan_status: str
    scanned_value: Optional[str] = None
    scanned_at: datetime


class ScanHistoryEnvelope(BaseModel):
    success: bool = True
    scans: List[ScanHistoryEntry]
