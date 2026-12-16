from fastapi import APIRouter
from app.ai.adapter import ModelAdapter
from app.config import settings

router = APIRouter(prefix="/api/health", tags=["Health"])


@router.get("")
def health_check():
    adapter = ModelAdapter()
    ollama_status = adapter.check_ollama_health()
    return {
        "status": "ok",
        "app": settings.app_name,
        "demo_mode": settings.demo_mode,
        "ai_provider": settings.ai_provider,
        "configured_model": settings.ollama_model,
        "ollama": ollama_status,
    }
