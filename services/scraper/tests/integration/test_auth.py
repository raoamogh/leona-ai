def test_missing_internal_key(client):
    response = client.get("/api/v1/status")

    assert response.status_code == 401


def test_invalid_internal_key(client):
    response = client.get(
        "/api/v1/status",
        headers={"X-Internal-Key": "invalid-key"},
    )

    assert response.status_code == 401


def test_valid_internal_key(client, internal_headers):
    response = client.get(
        "/api/v1/status",
        headers=internal_headers,
    )

    assert response.status_code == 200
    assert response.json()["success"] is True


def test_supported_extraction_types(client, internal_headers):
    response = client.get(
        "/api/v1/status",
        headers=internal_headers,
    )

    assert response.status_code == 200

    assert response.json()["data"]["extraction_types"] == [
        "email",
        "phone",
    ]
