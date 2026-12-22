from unittest.mock import AsyncMock

import pytest

from app.connectors.base import SourceUnavailable
from app.connectors.transport import HTTPDocument
from app.connectors.website import WebsiteConnector
from app.security.source_policy import (
    SourceAccessError,
    SourceAccessStatus,
    SourcePolicy,
)


@pytest.fixture
def permitted_policy():
    return SourcePolicy(
        status=SourceAccessStatus.PERMITTED,
        automated_access=True,
        business_contact_collection=True,
    )


async def test_fetch_html(
    monkeypatch,
    permitted_policy,
):
    monkeypatch.setattr(
        "app.connectors.website.enforce_robots_policy",
        AsyncMock(),
    )

    monkeypatch.setattr(
        "app.connectors.website.retrieve_document",
        AsyncMock(
            return_value=HTTPDocument(
                content="<html>Contact page</html>",
                content_type="text/html",
                status_code=200,
            )
        ),
    )

    connector = WebsiteConnector(permitted_policy)

    result = await connector.fetch("https://example.com/contact")

    assert result.content == "<html>Contact page</html>"
    assert result.content_type == "text/html"


async def test_restricted_source(monkeypatch):
    retrieve = AsyncMock()

    monkeypatch.setattr(
        "app.connectors.website.retrieve_document",
        retrieve,
    )

    connector = WebsiteConnector(
        SourcePolicy(
            status=SourceAccessStatus.RESTRICTED,
        )
    )

    with pytest.raises(SourceAccessError):
        await connector.fetch("https://example.com/contact")

    retrieve.assert_not_called()


async def test_non_html_response(
    monkeypatch,
    permitted_policy,
):
    monkeypatch.setattr(
        "app.connectors.website.enforce_robots_policy",
        AsyncMock(),
    )

    monkeypatch.setattr(
        "app.connectors.website.retrieve_document",
        AsyncMock(
            return_value=HTTPDocument(
                content="Plain text",
                content_type="text/plain",
                status_code=200,
            )
        ),
    )

    connector = WebsiteConnector(permitted_policy)

    with pytest.raises(SourceUnavailable):
        await connector.fetch("https://example.com/contact")
