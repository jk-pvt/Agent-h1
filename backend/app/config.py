import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    app_name: str = "FOUNDERMIND AI"
    app_env: str = "development"
    secret_key: str = "dev-local-secret-change-in-production"
    demo_mode: bool = True

    database_url: str = f"sqlite:///{BASE_DIR / 'data' / 'foundermind.db'}"
    upload_dir: str = str(BASE_DIR / "uploads")

    ai_provider: str = "ollama"
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "qwen2.5:3b"
    ollama_fallback_model: str = "mistral:latest"

    groq_api_key: str = ""
    gemini_api_key: str = ""

    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR.parent / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()

# Ensure required local directories exist
os.makedirs(BASE_DIR / "data", exist_ok=True)
os.makedirs(settings.upload_dir, exist_ok=True)
