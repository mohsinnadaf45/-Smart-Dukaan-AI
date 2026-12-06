import base64
import json
import re
from typing import Optional
import httpx
from app.core.config import get_settings
from app.schemas.scanner_schema import RecognitionDetails

VISION_PROMPT = (
    "Identify the grocery product in this image. Return ONLY valid JSON with keys: "
    '"product_name" (string), "brand" (string), "package_size" (string or null), '
    '"variant" (string or null), "confidence" (float between 0.0 and 1.0). '
    "Do NOT include or guess any price."
)


def _extract_json_block(text: str) -> Optional[dict]:
    match = re.search(r"\{.*\}", text, re.DOTALL)
    if not match:
        return None
    try:
        return json.loads(match.group(0))
    except json.JSONDecodeError:
        return None


async def _identify_with_gemini(
    image_bytes: bytes, content_type: str, api_key: str
) -> Optional[RecognitionDetails]:
    b64_image = base64.b64encode(image_bytes).decode("utf-8")
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.0-flash:generateContent?key={api_key}"
    )
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": VISION_PROMPT},
                    {"inline_data": {"mime_type": content_type, "data": b64_image}},
                ]
            }
        ]
    }
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(url, json=payload)
        resp.raise_for_status()
        data = resp.json()

    text = (
        data.get("candidates", [{}])[0]
        .get("content", {})
        .get("parts", [{}])[0]
        .get("text", "")
    )
    parsed = _extract_json_block(text)
    if not parsed:
        return None

    return RecognitionDetails(
        product_name=str(parsed.get("product_name") or "Unknown Product"),
        brand=str(parsed.get("brand") or "Unknown"),
        package_size=parsed.get("package_size"),
        variant=parsed.get("variant"),
        confidence=max(0.0, min(1.0, float(parsed.get("confidence") or 0.5))),
    )


async def _identify_with_openai(
    image_bytes: bytes, content_type: str, api_key: str
) -> Optional[RecognitionDetails]:
    b64_image = base64.b64encode(image_bytes).decode("utf-8")
    url = "https://api.openai.com/v1/chat/completions"
    headers = {"Authorization": f"Bearer {api_key}"}
    payload = {
        "model": "gpt-4o-mini",
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": VISION_PROMPT},
                    {
                        "type": "image_url",
                        "image_url": {"url": f"data:{content_type};base64,{b64_image}"},
                    },
                ],
            }
        ],
        "max_tokens": 250,
    }
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.post(url, headers=headers, json=payload)
        resp.raise_for_status()
        data = resp.json()

    text = data.get("choices", [{}])[0].get("message", {}).get("content", "")
    parsed = _extract_json_block(text)
    if not parsed:
        return None

    return RecognitionDetails(
        product_name=str(parsed.get("product_name") or "Unknown Product"),
        brand=str(parsed.get("brand") or "Unknown"),
        package_size=parsed.get("package_size"),
        variant=parsed.get("variant"),
        confidence=max(0.0, min(1.0, float(parsed.get("confidence") or 0.5))),
    )


def _fallback_filename_recognition(filename: str) -> RecognitionDetails:
    """
    Deterministic fallback when no external AI_API_KEY is configured.
    Extracts hint tokens from filename only (never invents prices).
    """
    stem = re.sub(r"\.[a-zA-Z0-9]+$", "", filename or "")
    cleaned = re.sub(r"[_-]+", " ", stem).strip()
    tokens = [t for t in cleaned.split() if len(t) > 1]

    if not tokens or cleaned.lower() in {"image", "photo", "capture", "upload", "blob"}:
        return RecognitionDetails(
            product_name="Unidentified Product",
            brand="Unknown",
            package_size=None,
            confidence=0.45,
        )

    size_match = re.search(r"\b(\d+\s*(?:g|kg|ml|l))\b", cleaned, re.IGNORECASE)
    package_size = size_match.group(1) if size_match else None

    return RecognitionDetails(
        product_name=cleaned.title(),
        brand=tokens[0].title(),
        package_size=package_size,
        confidence=0.78,
    )


async def identify_image(
    image_bytes: bytes, filename: str, content_type: str
) -> RecognitionDetails:
    """
    Identify a grocery product from an uploaded photo using configured AI vision provider,
    falling back gracefully when no AI key is configured.
    """
    settings = get_settings()
    provider = (settings.AI_PROVIDER or "").strip().lower()
    api_key = (settings.AI_API_KEY or "").strip()

    if api_key and provider == "gemini":
        try:
            result = await _identify_with_gemini(image_bytes, content_type, api_key)
            if result:
                return result
        except Exception:
            pass
    elif api_key and provider == "openai":
        try:
            result = await _identify_with_openai(image_bytes, content_type, api_key)
            if result:
                return result
        except Exception:
            pass

    return _fallback_filename_recognition(filename)
