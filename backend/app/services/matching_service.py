import re
from typing import List, Tuple
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from app.models.product import Product
from app.schemas.scanner_schema import RecognitionDetails


def _normalize_tokens(text: str) -> set[str]:
    return set(re.findall(r"[a-z0-9]+", (text or "").lower()))


def match_candidates(
    db: Session, recognition: RecognitionDetails, limit: int = 5
) -> List[Product]:
    """
    Rank active shop products by brand, product name, package size, and variant.
    Ensures distinct package sizes remain distinguishable for shopkeeper confirmation.
    """
    stmt = (
        select(Product)
        .options(selectinload(Product.barcodes))
        .where(Product.is_active.is_(True))
    )
    products = list(db.execute(stmt).scalars().all())
    if not products:
        return []

    rec_name_tokens = _normalize_tokens(recognition.product_name)
    rec_brand = (recognition.brand or "").strip().lower()
    rec_size_tokens = _normalize_tokens(recognition.package_size or "")
    rec_variant_tokens = _normalize_tokens(recognition.variant or "")

    scored: List[Tuple[float, Product]] = []
    for product in products:
        score = 0.0
        prod_brand = product.brand.lower()
        prod_name_tokens = _normalize_tokens(product.name)
        prod_size_tokens = _normalize_tokens(product.package_size)
        prod_variant_tokens = _normalize_tokens(product.variant or "")

        if rec_brand and (rec_brand == prod_brand or rec_brand in prod_brand or prod_brand in rec_brand):
            score += 3.0

        if rec_name_tokens and prod_name_tokens:
            overlap = len(rec_name_tokens & prod_name_tokens)
            score += (overlap / max(len(rec_name_tokens), 1)) * 4.0

        if rec_size_tokens and prod_size_tokens:
            if rec_size_tokens == prod_size_tokens:
                score += 2.5
            elif rec_size_tokens & prod_size_tokens:
                score += 1.0

        if rec_variant_tokens and prod_variant_tokens:
            if rec_variant_tokens & prod_variant_tokens:
                score += 1.5

        if score > 0:
            scored.append((score, product))

    scored.sort(key=lambda item: item[0], reverse=True)
    return [item[1] for item in scored[:limit]]
