import socket

import pytest

from app.security.url_validation import (
    UnsafeURLError,
    is_public_address,
    validate_url,
)


@pytest.mark.parametrize(
    "address",
    [
        "127.0.0.1",
        "10.0.0.1",
        "172.16.0.1",
        "192.168.1.1",
        "169.254.169.254",
        "0.0.0.0",
        "::1",
        "fc00::1",
        "fe80::1",
        "::ffff:127.0.0.1",
        "224.0.0.1",
        "100.64.0.1",
    ],
)
def test_prohibited_addresses(address):
    assert is_public_address(address) is False


@pytest.mark.parametrize(
    "address",
    [
        "8.8.8.8",
        "1.1.1.1",
        "2606:4700:4700::1111",
    ],
)
def test_public_addresses(address):
    assert is_public_address(address) is True


@pytest.mark.parametrize(
    "url",
    [
        "http://example.com",
        "https://localhost",
        "https://127.0.0.1",
        "https://192.168.1.1",
        "https://example.com:8080",
        "https://user:password@example.com",
        "https://metadata.internal",
        "https://example.com/#fragment",
        "file:///etc/passwd",
        "ftp://example.com",
    ],
)
async def test_prohibited_urls(url):
    with pytest.raises(UnsafeURLError):
        await validate_url(url)


async def test_private_dns_resolution(monkeypatch):
    async def mock_getaddrinfo(*args, **kwargs):
        return [
            (
                socket.AF_INET,
                socket.SOCK_STREAM,
                6,
                "",
                ("127.0.0.1", 443),
            )
        ]

    monkeypatch.setattr(
        "asyncio.BaseEventLoop.getaddrinfo",
        mock_getaddrinfo,
    )

    with pytest.raises(UnsafeURLError):
        await validate_url("https://example.com")


async def test_public_dns_resolution(monkeypatch):
    async def mock_getaddrinfo(*args, **kwargs):
        return [
            (
                socket.AF_INET,
                socket.SOCK_STREAM,
                6,
                "",
                ("8.8.8.8", 443),
            )
        ]

    monkeypatch.setattr(
        "asyncio.BaseEventLoop.getaddrinfo",
        mock_getaddrinfo,
    )

    result = await validate_url("https://example.com/contact")

    assert result.hostname == "example.com"
    assert result.port == 443
    assert result.addresses == ("8.8.8.8",)


async def test_mixed_dns_resolution(monkeypatch):
    async def mock_getaddrinfo(*args, **kwargs):
        return [
            (
                socket.AF_INET,
                socket.SOCK_STREAM,
                6,
                "",
                ("8.8.8.8", 443),
            ),
            (
                socket.AF_INET,
                socket.SOCK_STREAM,
                6,
                "",
                ("127.0.0.1", 443),
            ),
        ]

    monkeypatch.setattr(
        "asyncio.BaseEventLoop.getaddrinfo",
        mock_getaddrinfo,
    )

    with pytest.raises(UnsafeURLError):
        await validate_url("https://example.com")
