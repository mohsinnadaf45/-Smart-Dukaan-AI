import hmac
from typing import Optional
from fastapi import Header, HTTPException, status
from app.core.config import get_settings


def verify_shopkeeper_pin(
    x_shopkeeper_pin: Optional[str] = Header(default=None, alias="X-Shopkeeper-Pin"),
) -> None:
    """
    Validate shopkeeper PIN when SHOPKEEPER_PIN is configured in environment.
    If SHOPKEEPER_PIN is unset (default in local development), access is allowed.
    """
    settings = get_settings()
    configured_pin = (settings.SHOPKEEPER_PIN or "").strip()
    if not configured_pin:
        return

    if not x_shopkeeper_pin or not hmac.compare_digest(x_shopkeeper_pin.strip(), configured_pin):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing shopkeeper PIN.",
        )
