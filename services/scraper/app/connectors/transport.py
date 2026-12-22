import asyncio
from dataclasses import dataclass
from urllib.parse import urlsplit, urlunsplit

from app.connectors.base import SourceUnavailable
from app.core.config import get_settings
from app.security.url_validation import validate_url


@dataclass(frozen=True)
class HTTPDocument:
    content: str
    content_type: str
    status_code: int


async def retrieve_document(url: str) -> HTTPDocument:
    settings = get_settings()

    destination = await validate_url(url)

    parsed = urlsplit(destination.url)

    canonical_url = urlunsplit(
        (
            "https",
            destination.hostname,
            parsed.path or "/",
            parsed.query,
            "",
        )
    )

    address = destination.addresses[0]

    if ":" in address:
        address = f"[{address}]"

    resolve = f"{destination.hostname}:{destination.port}:{address}"

    process = await asyncio.create_subprocess_exec(
        "curl",
        "--disable",
        "--silent",
        "--show-error",
        "--globoff",
        "--noproxy",
        "*",
        "--proto",
        "=https",
        "--connect-timeout",
        "5",
        "--max-time",
        str(settings.request_timeout),
        "--max-filesize",
        str(settings.max_response_bytes),
        "--resolve",
        resolve,
        "--user-agent",
        settings.user_agent,
        "--header",
        "Accept: text/html,text/plain",
        "--write-out",
        "\n%{http_code}\n%{content_type}",
        "--url",
        canonical_url,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.DEVNULL,
    )

    try:
        async with asyncio.timeout(settings.request_timeout + 2):
            if process.stdout is None:
                raise SourceUnavailable("Unable to read response")

            chunks: list[bytes] = []
            total = 0

            while chunk := await process.stdout.read(65536):
                total += len(chunk)

                if total > settings.max_response_bytes + 1024:
                    raise SourceUnavailable("Response exceeds size limit")

                chunks.append(chunk)

            await process.wait()

    except TimeoutError as exc:
        raise SourceUnavailable("Request timed out") from exc

    finally:
        if process.returncode is None:
            process.kill()
            await process.wait()

    if process.returncode != 0:
        raise SourceUnavailable("Unable to retrieve document")

    output = b"".join(chunks)

    try:
        body, status, content_type = output.rsplit(
            b"\n",
            2,
        )

        status_code = int(status)

    except ValueError as exc:
        raise SourceUnavailable("Invalid HTTP response") from exc

    if len(body) > settings.max_response_bytes:
        raise SourceUnavailable("Response exceeds size limit")

    if status_code != 200:
        raise SourceUnavailable(f"Source returned HTTP {status_code}")

    media_type = (
        content_type.decode("ascii", errors="ignore").split(";", 1)[0].strip().lower()
    )

    if media_type not in {"text/html", "text/plain"}:
        raise SourceUnavailable("Unsupported content type")

    return HTTPDocument(
        content=body.decode("utf-8", errors="replace"),
        content_type=media_type,
        status_code=status_code,
    )
