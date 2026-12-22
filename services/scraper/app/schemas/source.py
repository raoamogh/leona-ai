from enum import StrEnum

from pydantic import BaseModel, Field, HttpUrl


class SourceType(StrEnum):
    WEBSITE = "website"
    YOUTUBE = "youtube"
    INSTAGRAM = "instagram"
    FACEBOOK = "facebook"
    LINKEDIN = "linkedin"
    TIKTOK = "tiktok"
    REDDIT = "reddit"
    X = "x"


class SourceStatus(StrEnum):
    AVAILABLE = "available"
    NOT_CONFIGURED = "not_configured"
    DISABLED = "disabled"


class SourceInfo(BaseModel):
    id: SourceType
    name: str
    status: SourceStatus

    supports_email: bool
    supports_phone: bool


class WebsiteExtractionRequest(BaseModel):
    url: HttpUrl

    default_region: str | None = Field(
        default=None,
        min_length=2,
        max_length=2,
    )

    extract_emails: bool = True
    extract_phones: bool = True

    permitted_business_source: bool = False
