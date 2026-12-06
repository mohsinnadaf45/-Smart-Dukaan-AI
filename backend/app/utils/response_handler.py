from typing import Any, Dict, Optional


def success_response(data: Optional[Dict[str, Any]] = None, message: Optional[str] = None) -> Dict[str, Any]:
    payload: Dict[str, Any] = {"success": True}
    if message:
        payload["message"] = message
    if data:
        payload.update(data)
    return payload


def error_response(message: str, code: Optional[str] = None) -> Dict[str, Any]:
    payload: Dict[str, Any] = {"success": False, "message": message}
    if code:
        payload["code"] = code
    return payload
