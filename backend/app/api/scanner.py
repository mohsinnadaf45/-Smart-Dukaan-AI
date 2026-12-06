from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.price_history import ScanHistory
from app.schemas.product_schema import ProductResponse
from app.schemas.scanner_schema import (
    BarcodeScanRequest,
    BarcodeScanResponse,
    ImageScanResponse,
)
from app.services import barcode_service, image_service, matching_service
from app.utils.image_validation import validate_uploaded_image

router = APIRouter(prefix="/scanner", tags=["Scanner"])

HIGH_CONFIDENCE_THRESHOLD = 0.90
MEDIUM_CONFIDENCE_THRESHOLD = 0.70


@router.post("/barcode", response_model=BarcodeScanResponse)
def identify_barcode(payload: BarcodeScanRequest, db: Session = Depends(get_db)):
    found, product = barcode_service.lookup_barcode(db, payload.barcode)
    if found and product:
        return BarcodeScanResponse(
            success=True,
            not_found=False,
            barcode=payload.barcode,
            product=ProductResponse.model_validate(product),
        )

    return BarcodeScanResponse(
        success=False,
        not_found=True,
        barcode=payload.barcode,
        product=None,
        message="Product not found for this barcode.",
    )


@router.post("/image", response_model=ImageScanResponse)
async def identify_product_image(
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    image_bytes = await validate_uploaded_image(image)
    recognition = await image_service.identify_image(
        image_bytes=image_bytes,
        filename=image.filename or "upload.jpg",
        content_type=image.content_type or "image/jpeg",
    )

    candidates = matching_service.match_candidates(db, recognition)
    confidence = recognition.confidence
    low_confidence = confidence < MEDIUM_CONFIDENCE_THRESHOLD or len(candidates) == 0
    needs_confirmation = not (
        confidence >= HIGH_CONFIDENCE_THRESHOLD and len(candidates) == 1
    )

    scan_record = ScanHistory(
        product_id=candidates[0].id if (len(candidates) == 1 and not needs_confirmation) else None,
        scan_method="image",
        scan_status="success" if candidates else "failure",
        scanned_value=recognition.product_name,
    )
    db.add(scan_record)
    db.commit()

    return ImageScanResponse(
        success=bool(candidates),
        recognition=recognition,
        confidence=confidence,
        candidates=[ProductResponse.model_validate(c) for c in candidates],
        needs_confirmation=needs_confirmation,
        low_confidence=low_confidence,
        message=(
            "Please confirm the exact product and package size."
            if candidates
            else "No matching registered products found. Try another photo or manual search."
        ),
    )
