from datetime import UTC, datetime

from app.extractors.email import extract_emails
from app.extractors.phone import extract_phones
from app.schemas.contact import (
    ContactType,
    ExtractedContact,
    ExtractionRequest,
    ExtractionResult,
)


def extract_contacts(
    request: ExtractionRequest,
) -> ExtractionResult:
    contacts: list[ExtractedContact] = []

    discovered_at = datetime.now(UTC)

    emails = extract_emails(request.content) if request.extract_emails else []

    phones = (
        extract_phones(
            request.content,
            request.default_region,
        )
        if request.extract_phones
        else []
    )

    for email in emails:
        contacts.append(
            ExtractedContact(
                type=ContactType.EMAIL,
                value=email,
                normalized_value=email,
                source_url=request.source_url,
                discovered_at=discovered_at,
            )
        )

    for phone in phones:
        contacts.append(
            ExtractedContact(
                type=ContactType.PHONE,
                value=phone,
                normalized_value=phone,
                source_url=request.source_url,
                discovered_at=discovered_at,
            )
        )

    return ExtractionResult(
        source_url=request.source_url,
        total_contacts=len(contacts),
        total_emails=len(emails),
        total_phones=len(phones),
        contacts=contacts,
    )
