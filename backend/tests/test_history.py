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


def test_stock_ended_restocked_alerts_and_history(client):
    p1 = client.post(
        "/api/v1/products",
        json={
            "name": "Toor Dal",
            "brand": "Loose Pulses",
            "package_size": "1 kg",
            "is_loose": True,
            "base_unit": "kg",
            "purchase_price": 130.0,
            "mrp": 160.0,
            "selling_price": 148.0,
            "stock_quantity": 4,
            "low_stock_threshold": 5,
        },
    ).json()["product"]

    # Initially low stock (4 <= 5)
    alerts_1 = client.get("/api/v1/products/stock/alerts").json()
    assert len(alerts_1["low_stock"]) == 1
    assert len(alerts_1["out_of_stock"]) == 0

    # Mark stock ended (0)
    ended = client.put(
        f"/api/v1/products/{p1['id']}/stock",
        json={"stock_quantity": 0, "reason": "Stock ended"},
    )
    assert ended.status_code == 200
    assert ended.json()["old_stock"] == 4
    assert ended.json()["stock_quantity"] == 0
    assert ended.json()["reason"] == "Stock ended"

    alerts_2 = client.get("/api/v1/products/stock/alerts").json()
    assert len(alerts_2["out_of_stock"]) == 1
    assert len(alerts_2["low_stock"]) == 0

    # Restock to 25 kg
    restock = client.put(
        f"/api/v1/products/{p1['id']}/stock",
        json={"stock_quantity": 25},
    )
    assert restock.status_code == 200
    assert restock.json()["reason"] == "Restocked"

    # Check product stock history and global stock history
    prod_hist = client.get(f"/api/v1/products/{p1['id']}/stock-history").json()["history"]
    assert len(prod_hist) == 2
    assert prod_hist[0]["new_stock"] == 25
    assert prod_hist[1]["new_stock"] == 0

    global_hist = client.get("/api/v1/history/stock").json()["history"]
    assert len(global_hist) == 2
    assert global_hist[0]["product_name"] == "Toor Dal"
