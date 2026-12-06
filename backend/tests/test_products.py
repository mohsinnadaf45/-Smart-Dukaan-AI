def _sample_product_payload(**overrides):
    data = {
        "name": "Parle-G Original Gluco Biscuits",
        "brand": "Parle",
        "package_size": "100 g",
        "variant": "Original",
        "purchase_price": 8.20,
        "mrp": 10.00,
        "selling_price": 9.50,
        "stock_quantity": 40,
        "barcode": "8901719110016",
    }
    data.update(overrides)
    return data


def test_create_and_retrieve_product(client):
    res = client.post("/api/v1/products", json=_sample_product_payload())
    assert res.status_code == 201
    body = res.json()
    assert body["success"] is True
    product = body["product"]
    assert product["name"] == "Parle-G Original Gluco Biscuits"
    assert product["selling_price"] == 9.5
    assert product["mrp"] == 10.0
    assert product["barcode"] == "8901719110016"

    get_res = client.get(f"/api/v1/products/{product['id']}")
    assert get_res.status_code == 200
    assert get_res.json()["product"]["id"] == product["id"]


def test_duplicate_barcode_rejected(client):
    res1 = client.post("/api/v1/products", json=_sample_product_payload())
    assert res1.status_code == 201

    res2 = client.post(
        "/api/v1/products",
        json=_sample_product_payload(name="Parle-G Duplicate", package_size="200 g"),
    )
    assert res2.status_code == 409


def test_separate_package_sizes_and_search(client):
    client.post(
        "/api/v1/products",
        json=_sample_product_payload(package_size="100 g", barcode="8901719110016"),
    )
    client.post(
        "/api/v1/products",
        json=_sample_product_payload(
            package_size="200 g",
            mrp=20.00,
            selling_price=19.00,
            barcode="8901719110023",
        ),
    )

    search_res = client.get("/api/v1/products/search", params={"q": "200 g"})
    assert search_res.status_code == 200
    items = search_res.json()["products"]
    assert len(items) == 1
    assert items[0]["package_size"] == "200 g"
    assert items[0]["selling_price"] == 19.0


def test_purchase_price_change_does_not_alter_selling_price(client):
    create_res = client.post("/api/v1/products", json=_sample_product_payload())
    product_id = create_res.json()["product"]["id"]

    update_res = client.put(
        f"/api/v1/products/{product_id}",
        json={"purchase_price": 8.90},
    )
    assert update_res.status_code == 200
    assert update_res.json()["product"]["purchase_price"] == 8.9
    assert update_res.json()["product"]["selling_price"] == 9.5


def test_deactivate_product(client):
    create_res = client.post("/api/v1/products", json=_sample_product_payload())
    product_id = create_res.json()["product"]["id"]

    del_res = client.delete(f"/api/v1/products/{product_id}")
    assert del_res.status_code == 200

    list_res = client.get("/api/v1/products")
    assert list_res.status_code == 200
    assert len(list_res.json()["products"]) == 0


def test_loose_weight_product_creation_and_filtering(client):
    client.post("/api/v1/products", json=_sample_product_payload())
    loose_res = client.post(
        "/api/v1/products",
        json={
            "name": "Wada Kolam Rice",
            "brand": "Loose",
            "package_size": "1 kg",
            "variant": "Old Harvest",
            "is_loose": True,
            "base_unit": "kg",
            "purchase_price": 58.00,
            "mrp": 75.00,
            "selling_price": 68.00,
            "stock_quantity": 50,
            "barcode": None,
        },
    )
    assert loose_res.status_code == 201
    loose_prod = loose_res.json()["product"]
    assert loose_prod["is_loose"] is True
    assert loose_prod["base_unit"] == "kg"
    assert loose_prod["selling_price"] == 68.0

    filtered = client.get("/api/v1/products", params={"is_loose": True})
    assert filtered.status_code == 200
    items = filtered.json()["products"]
    assert len(items) == 1
    assert items[0]["name"] == "Wada Kolam Rice"
