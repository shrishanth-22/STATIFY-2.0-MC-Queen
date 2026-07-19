import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent

env_file_path = BASE_DIR / ".env"
if not env_file_path.exists():
    env_file_path = ROOT_DIR / ".env"

class Settings(BaseSettings):
                        
    gemini_api_key: str | None = None
    model_name: str = "gemini-1.5-flash"
    embeddings_model_name: str = "text-embedding-004"

    host: str = "0.0.0.0"
    port: int = 8000
    log_level: str = "info"

    data_dir: str = str(BASE_DIR / "data")
    chroma_persist_dir: str = str(BASE_DIR / "data" / "chromadb")

    model_config = SettingsConfigDict(
        env_file=str(env_file_path) if env_file_path.exists() else None,
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
