import os
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict

# Base root directory of repository (resolve d:\major project)
_this_file = os.path.abspath(__file__)
# backend/app/core/config.py -> core(1) -> app(2) -> backend(3) -> root(4)
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(_this_file))))
if not os.path.exists(os.path.join(BASE_DIR, "data")):
    # If called from a different nesting, fallback
    BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(_this_file), "..", "..", ".."))

# Resolve sample path
_default_sample = os.path.join(BASE_DIR, "data", "sample", "sample_ai_hrm_publications.csv")
if not os.path.exists(_default_sample):
    alt = os.path.abspath(os.path.join(os.getcwd(), "data", "sample", "sample_ai_hrm_publications.csv"))
    if os.path.exists(alt):
        _default_sample = alt
    alt2 = os.path.abspath(os.path.join(os.getcwd(), "..", "data", "sample", "sample_ai_hrm_publications.csv"))
    if os.path.exists(alt2):
        _default_sample = alt2

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI Workforce Commander — Base-Paper Replication"
    VERSION: str = "1.0.0"
    API_V1_PREFIX: str = "/api/v1"
    
    # Database: SQLite default for zero-setup demo mode; supports Supabase / Postgres if provided
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        f"sqlite:///{os.path.join(BASE_DIR, 'data', 'ai_workforce.db')}"
    )
    
    # Local LLM: Ollama (No paid API keys, strictly open-weight local or graceful fallback)
    OLLAMA_BASE_URL: str = os.getenv("OLLAMA_BASE_URL", "http://127.0.0.1:11434")
    OLLAMA_MODEL: str = os.getenv("OLLAMA_MODEL", "llama3.2")
    OLLAMA_TIMEOUT_SECONDS: int = int(os.getenv("OLLAMA_TIMEOUT_SECONDS", "30"))
    
    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "*"
    ]
    
    # File Storage
    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR", os.path.join(BASE_DIR, "data", "raw"))
    PROCESSED_DIR: str = os.getenv("PROCESSED_DIR", os.path.join(BASE_DIR, "data", "processed"))
    REPORTS_DIR: str = os.getenv("REPORTS_DIR", os.path.join(BASE_DIR, "data", "reports"))
    SAMPLE_DATA_PATH: str = os.getenv("SAMPLE_DATA_PATH", _default_sample)
    
    # Max file upload size in MB
    MAX_UPLOAD_SIZE_MB: int = 50
    MAX_UPLOAD_ROWS: int = 100000

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()

# Ensure directories exist
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.PROCESSED_DIR, exist_ok=True)
os.makedirs(settings.REPORTS_DIR, exist_ok=True)
os.makedirs(os.path.join(BASE_DIR, "data"), exist_ok=True)

