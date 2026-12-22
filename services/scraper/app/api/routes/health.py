from fastapi import APIRouter

from app.core.config import get_settings

router = APIRouter()


@router.get("/health")
async def health():
    settings = get_settings()

    return {
        "success": True,
        "data": {
            "service": settings.app_name,
            "version": settings.app_version,
            "status": "healthy",
        },
    }


@router.get("/ready")
async def readiness():
    return {
        "success": True,
        "data": {
            "status": "ready",
        },
    }
