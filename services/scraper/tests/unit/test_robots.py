from unittest.mock import AsyncMock

import pytest

from app.connectors.base import (
    SourceNotAuthorized,
    SourceUnavailable,
)
from app.connectors.transport import HTTPDocument
from app.security.robots import enforce_robots_policy


async def test_allowed_path(monkeypatch):
    monkeypatch.setattr(
        "app.security.robots.retrieve_document",
        AsyncMock(
            return_value=HTTPDocument(
                content="User-agent: *\nAllow: /",
                content_type="text/plain",
                status_code=200,
            )
        ),
    )

    await enforce_robots_policy("https://example.com/contact")


async def test_disallowed_path(monkeypatch):
    monkeypatch.setattr(
        "app.security.robots.retrieve_document",
        AsyncMock(
            return_value=HTTPDocument(
                content="User-agent: *\nDisallow: /",
                content_type="text/plain",
                status_code=200,
            )
        ),
    )

    with pytest.raises(SourceNotAuthorized):
        await enforce_robots_policy("https://example.com/contact")


async def test_unavailable_policy(monkeypatch):
    monkeypatch.setattr(
        "app.security.robots.retrieve_document",
        AsyncMock(side_effect=SourceUnavailable("Request failed")),
    )

    with pytest.raises(SourceNotAuthorized):
        await enforce_robots_policy("https://example.com/contact")
