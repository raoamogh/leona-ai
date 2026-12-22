import asyncio
import ipaddress
import re
import socket
from dataclasses import dataclass
from urllib.parse import urlsplit

from app.core.config import get_settings


class UnsafeURLError(ValueError):
    pass


@dataclass(frozen=True)
class ValidatedURL:
    url: str
    hostname: str
    port: int
    addresses: tuple[str, ...]


def is_public_address(address: str) -> bool:
    try:
        ip = ipaddress.ip_address(address)

        if isinstance(ip, ipaddress.IPv6Address):
            if ip.ipv4_mapped:
                ip = ip.ipv4_mapped

        return (
            ip.is_global
            and not ip.is_multicast
            and not ip.is_reserved
            and not ip.is_loopback
            and not ip.is_link_local
            and not ip.is_unspecified
        )

    except ValueError:
        return False


async def validate_url(url: str) -> ValidatedURL:
    settings = get_settings()
    url = url.strip()

    if not url or len(url) > settings.max_url_length:
        raise UnsafeURLError("Invalid URL length")

    if any(ord(character) <= 32 for character in url):
        raise UnsafeURLError("Invalid URL characters")

    if "\\" in url:
        raise UnsafeURLError("Invalid URL characters")

    try:
        parsed = urlsplit(url)

        hostname = parsed.hostname
        port = parsed.port if parsed.port is not None else 443

    except ValueError as exc:
        raise UnsafeURLError("Malformed URL") from exc

    if parsed.scheme != "https":
        raise UnsafeURLError("Only HTTPS URLs are supported")

    if not hostname:
        raise UnsafeURLError("Missing hostname")

    if parsed.username is not None or parsed.password is not None:
        raise UnsafeURLError("URL credentials are not supported")

    if port != 443:
        raise UnsafeURLError("Only standard HTTPS ports are supported")

    if parsed.fragment:
        raise UnsafeURLError("URL fragments are not supported")

    hostname = hostname.lower().rstrip(".")

    if (
        hostname == "localhost"
        or hostname.endswith(".localhost")
        or hostname.endswith(".local")
        or hostname.endswith(".internal")
        or "." not in hostname
    ):
        raise UnsafeURLError("Internal destinations are prohibited")

    try:
        ipaddress.ip_address(hostname)
    except ValueError:
        pass
    else:
        raise UnsafeURLError("Direct IP addresses are not supported")

    try:
        hostname = hostname.encode("idna").decode("ascii")
    except UnicodeError as exc:
        raise UnsafeURLError("Invalid hostname") from exc

    if len(hostname) > 253 or not all(
        re.fullmatch(
            r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?",
            label,
        )
        for label in hostname.split(".")
    ):
        raise UnsafeURLError("Invalid hostname")

    try:
        async with asyncio.timeout(5):
            records = await asyncio.get_running_loop().getaddrinfo(
                hostname,
                port,
                type=socket.SOCK_STREAM,
            )

    except (OSError, TimeoutError) as exc:
        raise UnsafeURLError("Unable to resolve hostname") from exc

    addresses = tuple(sorted({str(record[4][0]) for record in records}))

    if not addresses:
        raise UnsafeURLError("No DNS records found")

    if not all(is_public_address(ip) for ip in addresses):
        raise UnsafeURLError("Destination resolves to a prohibited address")

    return ValidatedURL(
        url=url,
        hostname=hostname,
        port=port,
        addresses=addresses,
    )
