from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[1] / ".env",
        extra="ignore",
    )

    app_name: str = "BarberBook"
    database_url: str = Field(...)
    secret_key: str = Field(...)
    access_token_expires_minutes: int = Field(...)
    refresh_token_expires_days: int = Field(...)
    cors_origins: str = Field(...)


settings = Settings()