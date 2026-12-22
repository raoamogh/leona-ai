import secrets
from typing import Annotated

from fastapi import Header, HTTPException

from app.core.config import get_settings


async def require_internal_auth(
    x_internal_key: Annotated[str | None, Header()] = None,
) -> None:
    expected = get_settings().internal_api_key.get_secret_value()

    if not x_internal_key or not secrets.compare_digest(
        x_internal_key.encode(),
        expected.encode(),
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid internal credentials",
        )
