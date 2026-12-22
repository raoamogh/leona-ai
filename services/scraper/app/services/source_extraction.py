from app.connectors.website import WebsiteConnector
from app.schemas.contact import (
    ExtractionRequest,
    ExtractionResult,
)
from app.schemas.source import WebsiteExtractionRequest
from app.security.source_policy import SourcePolicy
from app.services.contact_extraction import extract_contacts


async def extract_from_website(
    request: WebsiteExtractionRequest,
    policy: SourcePolicy,
) -> ExtractionResult:
    connector = WebsiteConnector(policy)

    document = await connector.fetch(str(request.url))

    extraction_request = ExtractionRequest(
        content=document.content,
        source_url=request.url,
        default_region=request.default_region,
        extract_emails=request.extract_emails,
        extract_phones=request.extract_phones,
        authorized_source=True,
    )

    return extract_contacts(extraction_request)
