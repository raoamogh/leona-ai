from urllib.parse import unquote

from bs4 import BeautifulSoup

from app.validators.email import normalize_email

BUSINESS_MAILBOXES = frozenset(
    {
        "info",
        "contact",
        "hello",
        "sales",
        "support",
        "business",
        "partnerships",
        "marketing",
        "office",
        "enquiries",
        "inquiries",
        "press",
        "media",
        "booking",
        "bookings",
        "collaborations",
        "customerservice",
    }
)


def extract_emails(content: str) -> list[str]:
    soup = BeautifulSoup(content, "lxml")

    results: set[str] = set()

    for anchor in soup.find_all("a", href=True):
        href = str(anchor.get("href", ""))

        if not href.lower().startswith("mailto:"):
            continue

        address = unquote(href[7:].split("?", 1)[0])

        normalized = normalize_email(address)

        if normalized is None:
            continue

        mailbox = normalized.rsplit("@", 1)[0]

        if mailbox.lower() not in BUSINESS_MAILBOXES:
            continue

        results.add(normalized)

    return sorted(results)
