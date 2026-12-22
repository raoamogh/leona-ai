import phonenumbers
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from app.schemas.contact import ExtractionRequest
from app.security.auth import require_internal_auth
from app.services.contact_extraction import extract_contacts

router = APIRouter(
    prefix="/api/v1/extraction",
    tags=["extraction"],
    dependencies=[Depends(require_internal_auth)],
)


@router.post("/contacts")
def extract(request: ExtractionRequest):
    if not request.authorized_source:
        raise HTTPException(
            status_code=403,
            detail="Source authorization is required",
        )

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

    result = extract_contacts(request)

    return {
        "success": True,
        "data": result.model_dump(mode="json"),
    }
