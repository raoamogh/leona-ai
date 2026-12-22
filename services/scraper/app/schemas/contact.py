from datetime import datetime
from enum import StrEnum

from pydantic import BaseModel, Field, HttpUrl


class ContactType(StrEnum):
    EMAIL = "email"
    PHONE = "phone"


class VerificationStatus(StrEnum):
    UNVERIFIED = "unverified"
    FORMAT_VALID = "format_valid"
    VERIFIED = "verified"
    INVALID = "invalid"


class OutreachStatus(StrEnum):
    PENDING_REVIEW = "pending_review"
    ELIGIBLE = "eligible"
    SUPPRESSED = "suppressed"


class ExtractedContact(BaseModel):
    type: ContactType
    value: str
    normalized_value: str

    source_url: HttpUrl

    verification_status: VerificationStatus = VerificationStatus.FORMAT_VALID

    outreach_status: OutreachStatus = OutreachStatus.PENDING_REVIEW

    discovered_at: datetime


class ExtractionRequest(BaseModel):
    content: str = Field(
        min_length=1,
        max_length=250_000,
    )

    source_url: HttpUrl

    default_region: str | None = Field(
        default=None,
        min_length=2,
        max_length=2,
    )

    extract_emails: bool = True
    extract_phones: bool = True

    authorized_source: bool = False


class ExtractionResult(BaseModel):
    source_url: HttpUrl

    total_contacts: int
    total_emails: int
    total_phones: int

    contacts: list[ExtractedContact]
