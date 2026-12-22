from functools import lru_cache

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "leona-scraper"
    app_env: str = "development"
    app_version: str = "0.1.0"

    host: str = "127.0.0.1"
    port: int = 8001

    internal_api_key: SecretStr = Field(min_length=32)

    request_timeout: int = Field(default=20, ge=1, le=60)
    max_response_bytes: int = Field(default=5242880, ge=1024)
    max_concurrent_requests: int = Field(default=5, ge=1, le=20)

    user_agent: str = "LeonaAI/0.1"
    max_html_characters: int = Field(
        default=250_000,
        ge=1024,
        le=250_000,
    )

    max_url_length: int = Field(
        default=2048,
        ge=256,
        le=4096,
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()  # pyright: ignore[reportCallIssue]
