import os
from fastapi import APIRouter
from backend.config import settings

router = APIRouter()

@router.get("/")
async def get_root():
    """Returns basic status indicating application is running."""
    return {"status": "running"}

@router.get("/health")
async def get_health():
    """Standard health check validation."""
    return {"status": "healthy"}

@router.get("/api/health")
async def legacy_health_check():
    """Backward compatibility health check for frontend diagnostics."""
    return {
        "status": "healthy",
        "model": settings.model_name,
        "api_key_configured": settings.gemini_api_key is not None
    }
