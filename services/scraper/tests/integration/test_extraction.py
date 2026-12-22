PAYLOAD = {
    "content": """
        <a href="mailto:sales@example.com">Sales</a>
        <a href="tel:+12025550100">Office</a>
    """,
    "source_url": "https://example.com/contact",
    "default_region": "US",
    "extract_emails": True,
    "extract_phones": True,
    "authorized_source": True,
}


def test_extract_contacts(client, internal_headers):
    response = client.post(
        "/api/v1/extraction/contacts",
        json=PAYLOAD,
        headers=internal_headers,
    )

    assert response.status_code == 200

    data = response.json()["data"]

    assert data["total_contacts"] == 2
    assert data["total_emails"] == 1
    assert data["total_phones"] == 1


def test_unauthenticated_extraction(client):
    response = client.post(
        "/api/v1/extraction/contacts",
        json=PAYLOAD,
    )

    assert response.status_code == 401


def test_unauthorized_source(client, internal_headers):
    response = client.post(
        "/api/v1/extraction/contacts",
        json={
            **PAYLOAD,
            "authorized_source": False,
        },
        headers=internal_headers,
    )

    assert response.status_code == 403


def test_email_only(client, internal_headers):
    response = client.post(
        "/api/v1/extraction/contacts",
        json={
            **PAYLOAD,
            "extract_phones": False,
        },
        headers=internal_headers,
    )

    assert response.status_code == 200

    data = response.json()["data"]

    assert data["total_emails"] == 1
    assert data["total_phones"] == 0


def test_outreach_requires_review(client, internal_headers):
    response = client.post(
        "/api/v1/extraction/contacts",
        json=PAYLOAD,
        headers=internal_headers,
    )

    assert response.status_code == 200

    for contact in response.json()["data"]["contacts"]:
        assert contact["outreach_status"] == "pending_review"


def test_no_extraction_type(client, internal_headers):
    response = client.post(
        "/api/v1/extraction/contacts",
        json={
            **PAYLOAD,
            "extract_emails": False,
            "extract_phones": False,
        },
        headers=internal_headers,
    )

    assert response.status_code == 422
