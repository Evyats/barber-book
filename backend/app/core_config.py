from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "BarberBook"
    database_url: str = Field(
        "postgresql+psycopg2://barber:barber@localhost:5432/barberbook"
    )
    secret_key: str = Field("change-me")
    access_token_expires_minutes: int = Field(15)
    refresh_token_expires_days: int = Field(7)
    cors_origins: str = Field("http://localhost:5173")


settings = Settings()
