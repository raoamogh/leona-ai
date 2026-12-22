from app.extractors.email import extract_emails
from app.validators.email import normalize_email


def test_valid_email():
    assert normalize_email("sales@example.com") == "sales@example.com"


def test_invalid_email():
    assert normalize_email("invalid-email") is None


def test_business_email_extraction():
    content = """
    <a href="mailto:sales@example.com">Sales</a>
    <a href="mailto:info@example.com">Info</a>
    """

    assert extract_emails(content) == [
        "info@example.com",
        "sales@example.com",
    ]


def test_duplicate_emails():
    content = """
    <a href="mailto:sales@example.com">Sales</a>
    <a href="mailto:sales@example.com">Sales</a>
    """

    assert len(extract_emails(content)) == 1


def test_personal_mailbox_excluded():
    content = """
    <a href="mailto:person@example.com">Personal</a>
    """

    assert extract_emails(content) == []


def test_mailto_query_parameters():
    content = """
    <a href="mailto:sales@example.com?subject=Hello">
        Contact
    </a>
    """

    assert extract_emails(content) == ["sales@example.com"]
