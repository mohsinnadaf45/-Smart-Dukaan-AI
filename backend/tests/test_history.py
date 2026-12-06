def test_scan_history_endpoint_records_success_and_failure(client):
    client.post(
        "/api/v1/products",
        json={
            "name": "Amul Taaza",
            "brand": "Amul",
            "package_size": "500 ml",
            "purchase_price": 25.0,
            "mrp": 27.0,
            "selling_price": 27.0,
            "barcode": "8901262010016",
        },
    )

    client.post("/api/v1/scanner/barcode", json={"barcode": "8901262010016"})
    client.post("/api/v1/scanner/barcode", json={"barcode": "9999999999999"})

    res = client.get("/api/v1/history/scans")
    assert res.status_code == 200
    scans = res.json()["scans"]
    assert len(scans) == 2
    statuses = {s["scan_status"] for s in scans}
    assert statuses == {"success", "failure"}
