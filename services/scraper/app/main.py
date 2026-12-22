from fastapi import Depends, FastAPI

from app.api.routes.extraction import router as extraction_router
from app.api.routes.health import router as health_router
from app.api.routes.sources import router as sources_router
from app.core.config import get_settings
from app.security.auth import require_internal_auth

settings = get_settings()

app = FastAPI(
    title="Leona AI Contact Extraction Service",
    version=settings.app_version,
    docs_url="/docs" if settings.app_env == "development" else None,
    openapi_url=("/openapi.json" if settings.app_env == "development" else None),
    redoc_url=None,
)

app.include_router(health_router)
app.include_router(extraction_router)
app.include_router(sources_router)


@app.get(
    "/api/v1/status",
    dependencies=[Depends(require_internal_auth)],
)
async def status():
    return {
        "success": True,
        "data": {
            "service": settings.app_name,
            "status": "operational",
            "extraction_types": [
                "email",
                "phone",
            ],
        },
    }
