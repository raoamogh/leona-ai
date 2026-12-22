from unittest.mock import AsyncMock

from app.schemas.contact import ExtractionResult


def test_missing_internal_key(client):
    response = client.post(
        "/api/v1/sources/website/extract",
        json={
            "url": "https://example.com/",
            "access_status": "permitted",
        },
    )

    assert response.status_code == 401


def test_restricted_source(client, internal_headers):
    response = client.post(
        "/api/v1/sources/website/extract",
        headers=internal_headers,
        json={
            "url": "https://example.com/",
            "access_status": "restricted",
        },
    )

    assert response.status_code == 403


def test_no_extraction_type(client, internal_headers):
    response = client.post(
        "/api/v1/sources/website/extract",
        headers=internal_headers,
        json={
            "url": "https://example.com/",
            "access_status": "permitted",
            "extract_emails": False,
            "extract_phones": False,
        },
    )

    assert response.status_code == 422


def test_successful_extraction(
    client,
    internal_headers,
    monkeypatch,
):
    extract = AsyncMock(
        return_value=ExtractionResult(
            source_url="https://example.com/",  # type: ignore
            total_contacts=0,
            total_emails=0,
            total_phones=0,
            contacts=[],
        )
    )

    monkeypatch.setattr(
        "app.api.routes.sources.extract_from_website",
        extract,
    )

    response = client.post(
        "/api/v1/sources/website/extract",
        headers=internal_headers,
        json={
            "url": "https://example.com/",
            "access_status": "permitted",
            "automated_access": True,
            "business_contact_collection": True,
        },
    )

    assert response.status_code == 200
    assert response.json()["success"] is True

    extract.assert_awaited_once()
