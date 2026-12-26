from pathlib import Path
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    APP_BASE_URL: str = "http://localhost:8000"

    # Security & JWT Settings
    # Required, no default: signs every JWT. If it were guessable, anyone could
    # forge a login token. Generate one with:
    #   python -c "import secrets; print(secrets.token_urlsafe(48))"
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # Database & Infrastructure Settings
    DATABASE_URL: str = "sqlite:///./auth.db"
    FRONTEND_URL: str = "http://localhost:3000"

    # --- MAIL SETTINGS ---
    MAIL_USERNAME: str = ""
    MAIL_PASSWORD: str = ""
    MAIL_FROM: str = "noreply@yourdomain.com"
    MAIL_FROM_ADDRESS: str = "noreply@yourdomain.com"
    MAIL_FROM_NAME: str = "Demo"
    MAIL_PORT: int = 1025
    MAIL_SERVER: str = "127.0.0.1"
    MAIL_STARTTLS: bool = False
    MAIL_SSL_TLS: bool = False
    USE_CREDENTIALS: bool = False

    # --- S3 / NEON OBJECT STORAGE ---
    AWS_ENDPOINT_URL_S3: str
    AWS_ACCESS_KEY_ID: str
    AWS_SECRET_ACCESS_KEY: str
    AWS_REGION: str = "us-east-2"
    NEON_STORAGE_BUCKET: str

    @field_validator("SECRET_KEY")
    @classmethod
    def secret_key_must_be_strong(cls, v: str) -> str:
        if len(v) < 32 or "change-me" in v:
            raise ValueError(
                "SECRET_KEY must be set in .env to a random value of at least 32 characters."
            )
        return v

    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parent.parent.parent / ".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",   # keep this — boto3 also reads AWS_* from env directly
    )


settings = Settings()