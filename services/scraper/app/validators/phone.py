import phonenumbers
from phonenumbers import (
    NumberParseException,
    PhoneNumberFormat,
)


def normalize_phone(
    value: str,
    region: str | None = None,
) -> str | None:
    try:
        number = phonenumbers.parse(
            value.strip(),
            region.upper() if region else None,
        )

        if not phonenumbers.is_possible_number(number):
            return None

        if not phonenumbers.is_valid_number(number):
            return None

        return phonenumbers.format_number(
            number,
            PhoneNumberFormat.E164,
        )

    except NumberParseException:
        return None
