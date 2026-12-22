import asyncio

import phonenumbers
from fastapi import APIRouter, Depends, HTTPException

from app.connectors.base import (
    SourceNotAuthorized,
    SourceUnavailable,
)
from app.core.config import get_settings
from app.schemas.source import WebsiteExtractionRequest
from app.security.auth import require_internal_auth
from app.security.source_policy import (
    SourceAccessError,
    SourceAccessStatus,
    SourcePolicy,
)
from app.security.url_validation import UnsafeURLError
from app.services.source_extraction import extract_from_website

router = APIRouter(
    prefix="/api/v1/sources",
    tags=["sources"],
    dependencies=[Depends(require_internal_auth)],
)

semaphore = asyncio.Semaphore(get_settings().max_concurrent_requests)


class InternalWebsiteRequest(WebsiteExtractionRequest):
    access_status: SourceAccessStatus
    automated_access: bool = False
    business_contact_collection: bool = False


@router.post("/website/extract")
async def extract_website(
    request: InternalWebsiteRequest,
):
    if not request.extract_emails and not request.extract_phones:
        raise HTTPException(
            status_code=422,
            detail="Select at least one extraction type",
        )

    if (
        request.default_region
        and request.default_region.upper() not in phonenumbers.SUPPORTED_REGIONS
    ):
        raise HTTPException(
            status_code=422,
            detail="Invalid default region",
        )

    policy = SourcePolicy(
        status=request.access_status,
        automated_access=request.automated_access,
        business_contact_collection=(request.business_contact_collection),
    )

    try:
        async with asyncio.timeout(55):
            async with semaphore:
                result = await extract_from_website(
                    request,
                    policy,
                )

    except UnsafeURLError as exc:
        raise HTTPException(
            status_code=400,
            detail="Unsafe source URL",
        ) from exc

    except (SourceAccessError, SourceNotAuthorized) as exc:
        raise HTTPException(
            status_code=403,
            detail="Source access is restricted",
        ) from exc

    except SourceUnavailable as exc:
        raise HTTPException(
            status_code=502,
            detail="Source is unavailable",
        ) from exc

    except TimeoutError as exc:
        raise HTTPException(
            status_code=504,
            detail="Extraction timed out",
        ) from exc

    return {
        "success": True,
        "data": result.model_dump(mode="json"),
    }
