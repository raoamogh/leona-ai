from app.extractors.phone import extract_phones
from app.validators.phone import normalize_phone


def test_international_phone():
    assert normalize_phone("+1 202 555 0100") == "+12025550100"


def test_local_phone():
    assert (
        normalize_phone(
            "2025550100",
            "US",
        )
        == "+12025550100"
    )


def test_invalid_phone():
    assert normalize_phone("123", "US") is None


def test_phone_extraction():
    content = """
    <a href="tel:+12025550100">Office</a>
    """

    assert extract_phones(content) == ["+12025550100"]


def test_duplicate_phones():
    content = """
    <a href="tel:+12025550100">Office</a>
    <a href="tel:+1-202-555-0100">Office</a>
    """

    assert len(extract_phones(content)) == 1


def test_missing_region():
    assert normalize_phone("2025550100") is None
