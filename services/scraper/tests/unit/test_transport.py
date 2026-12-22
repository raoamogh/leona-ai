from unittest.mock import AsyncMock

import pytest

from app.connectors.transport import retrieve_document
from app.security.url_validation import UnsafeURLError


async def test_unsafe_destination_never_starts_curl(
    monkeypatch,
):
    validate = AsyncMock(side_effect=UnsafeURLError("Prohibited destination"))

    subprocess = AsyncMock()

    monkeypatch.setattr(
        "app.connectors.transport.validate_url",
        validate,
    )

    monkeypatch.setattr(
        "app.connectors.transport.asyncio.create_subprocess_exec",
        subprocess,
    )

    with pytest.raises(UnsafeURLError):
        await retrieve_document("https://localhost")

    subprocess.assert_not_called()
