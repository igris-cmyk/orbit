"""
Orbit — Database Configuration
"""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://orbit:orbit@localhost:5432/orbit"
    SECRET_KEY: str = "orbit-dev-secret-key-change-in-production"
    DEBUG: bool = True

    class Config:
        env_file = ".env"


settings = Settings()
