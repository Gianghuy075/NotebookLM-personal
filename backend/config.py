import os
from pathlib import Path
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    """Application settings"""
    
    # API Keys
    openai_api_key: str = os.getenv("OPENAI_API_KEY", "")
    anthropic_api_key: str = os.getenv("ANTHROPIC_API_KEY", "")
    groq_api_key: str = os.getenv("GROQ_API_KEY", "")
    google_api_key: str = os.getenv("GOOGLE_API_KEY", "")
    
    # Paths
    base_dir: Path = Path(__file__).parent.parent
    data_dir: Path = base_dir / "backend" / "data"
    documents_dir: Path = data_dir / "documents"
    uploads_dir: Path = base_dir / "uploads"
    
    # Server
    server_host: str = "127.0.0.1"
    server_port: int = 8000
    
    # AI Settings
    default_provider: str = "openai"
    default_model: str = "gpt-4o-mini"
    
    class Config:
        env_file = ".env"
        case_sensitive = False

settings = Settings()

# Ensure directories exist
settings.documents_dir.mkdir(parents=True, exist_ok=True)
settings.uploads_dir.mkdir(parents=True, exist_ok=True)
(settings.data_dir / "conversations").mkdir(parents=True, exist_ok=True)
