def _create_product(client):
    res = client.post(
        "/api/v1/products",
        json={
            "name": "Maggi Noodles",
            "brand": "Nestle",
            "package_size": "70 g",
            "variant": "Masala",
            "purchase_price": 12.0,
            "mrp": 14.0,
            "selling_price": 14.0,
            "barcode": "8901058851397",
        },
    )
    return res.json()["product"]["id"]


def test_selling_price_update_and_history_preservation(client):
    product_id = _create_product(client)

    update_1 = client.put(
        f"/api/v1/prices/{product_id}",
        json={"selling_price": 13.5},
    )
    assert update_1.status_code == 200
    assert update_1.json()["old_price"] == 14.0
    assert update_1.json()["selling_price"] == 13.5

    update_2 = client.put(
        f"/api/v1/prices/{product_id}",
        json={"selling_price": 13.0},
    )
    assert update_2.status_code == 200

    hist_res = client.get(f"/api/v1/prices/{product_id}/history")
    assert hist_res.status_code == 200
    history = hist_res.json()["history"]
    assert len(history) == 2
    assert history[0]["new_price"] == 13.0
    assert history[1]["old_price"] == 14.0


def test_reject_selling_price_above_mrp(client):
    product_id = _create_product(client)

    bad_res = client.put(
        f"/api/v1/prices/{product_id}",
        json={"selling_price": 15.0},
    )
    assert bad_res.status_code == 400
    assert "MRP" in bad_res.json()["detail"]

    current_res = client.get(f"/api/v1/prices/{product_id}")
    assert current_res.status_code == 200
    assert current_res.json()["selling_price"] == 14.0
