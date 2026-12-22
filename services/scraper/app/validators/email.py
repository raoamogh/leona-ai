from email_validator import (
    EmailNotValidError,
    validate_email,
)


def normalize_email(value: str) -> str | None:
    try:
        result = validate_email(
            value.strip(),
            check_deliverability=False,
        )

        return result.normalized

    except EmailNotValidError:
        return None
