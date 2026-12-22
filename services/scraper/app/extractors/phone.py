from urllib.parse import unquote

from bs4 import BeautifulSoup

from app.validators.phone import normalize_phone


def extract_phones(
    content: str,
    region: str | None = None,
) -> list[str]:
    soup = BeautifulSoup(content, "lxml")

    results: set[str] = set()

    for anchor in soup.find_all("a", href=True):
        href = str(anchor.get("href", ""))

        if not href.lower().startswith("tel:"):
            continue

        value = unquote(href[4:])

        normalized = normalize_phone(
            value,
            region,
        )

        if normalized is not None:
            results.add(normalized)

    return sorted(results)
