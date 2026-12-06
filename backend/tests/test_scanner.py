import io
from PIL import Image


def _make_png_bytes() -> bytes:
    buf = io.BytesIO()
    img = Image.new("RGB", (64, 64), color=(16, 185, 129))
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_barcode_lookup_found_and_not_found(client):
    client.post(
        "/api/v1/products",
        json={
            "name": "Tata Salt",
            "brand": "Tata",
            "package_size": "1 kg",
            "purchase_price": 24.0,
            "mrp": 28.0,
            "selling_price": 27.0,
            "barcode": "8904043901015",
        },
    )

    found_res = client.post(
        "/api/v1/scanner/barcode",
        json={"barcode": "8904043901015"},
    )
    assert found_res.status_code == 200
    body = found_res.json()
    assert body["success"] is True
    assert body["not_found"] is False
    assert body["product"]["selling_price"] == 27.0

    missing_res = client.post(
        "/api/v1/scanner/barcode",
        json={"barcode": "0000000000000"},
    )
    assert missing_res.status_code == 200
    missing_body = missing_res.json()
    assert missing_body["success"] is False
    assert missing_body["not_found"] is True
    assert missing_body["product"] is None


def test_image_recognition_matches_candidates_and_rejects_bad_file(client):
    client.post(
        "/api/v1/products",
        json={
            "name": "Parle-G Biscuits",
            "brand": "Parle",
            "package_size": "100 g",
            "purchase_price": 8.0,
            "mrp": 10.0,
            "selling_price": 9.5,
            "barcode": "8901719110016",
        },
    )

    png_bytes = _make_png_bytes()
    res = client.post(
        "/api/v1/scanner/image",
        files={"image": ("parle_g_100g.png", png_bytes, "image/png")},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert len(data["candidates"]) == 1
    assert data["candidates"][0]["name"] == "Parle-G Biscuits"

    bad_res = client.post(
        "/api/v1/scanner/image",
        files={"image": ("notes.txt", b"not-an-image", "text/plain")},
    )
    assert bad_res.status_code == 400
