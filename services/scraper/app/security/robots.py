from urllib.parse import urlsplit, urlunsplit
from urllib.robotparser import RobotFileParser

from app.connectors.base import (
    SourceNotAuthorized,
    SourceUnavailable,
)
from app.connectors.transport import retrieve_document
from app.core.config import get_settings


async def enforce_robots_policy(url: str) -> None:
    parsed = urlsplit(url)

    robots_url = urlunsplit(
        (
            parsed.scheme,
            parsed.netloc,
            "/robots.txt",
            "",
            "",
        )
    )

    try:
        document = await retrieve_document(robots_url)

    except SourceUnavailable as exc:
        raise SourceNotAuthorized("Unable to establish crawling policy") from exc

    if document.content_type != "text/plain":
        raise SourceNotAuthorized("Invalid crawling policy response")

    parser = RobotFileParser()

    parser.set_url(robots_url)
    parser.parse(document.content.splitlines())

    if not parser.can_fetch(
        get_settings().user_agent,
        url,
    ):
        raise SourceNotAuthorized("Source prohibits automated access")
