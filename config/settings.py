import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # AI Service API Keys
    OPENAI_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    PARALLEL_AI_API_KEY: str = ""
    NANO_BANANA_API_KEY: str = ""
    MEM0_API_KEY: str = ""
    
    # Additional AI Services
    GROQ_API_KEY: str = ""
    MEM0_PROJECT_ID: str = ""
    MEM0_ORG_ID: str = ""
    
    # Social Media API Keys
    TWITTER_API_KEY: str = ""
    TWITTER_API_SECRET: str = ""
    INSTAGRAM_API_KEY: str = ""
    YOUTUBE_API_KEY: str = ""
    LINKEDIN_CLIENT_ID: str = ""
    LINKEDIN_CLIENT_SECRET: str = ""
    META_ACCESS_TOKEN: str = ""
    
    # Database
    DATABASE_URL: str = "sqlite:///./content_engine.db"
    
    # App Settings
    DEBUG: bool = True
    HOST: str = "localhost"
    PORT: int = 8000
    FRONTEND_URL: str = "http://localhost:3000"
    
    class Config:
        env_file = ".env"
        extra = "ignore"  # This allows extra fields in .env to be ignored

settings = Settings()
