"""Configuration classes for the CodeAble Flask backend.

Values are read from environment variables (optionally loaded from backend/.env)
with safe defaults for local development.
"""

import os


class Config:
    """Base configuration shared by all environments."""

    APP_NAME = "CodeAble"
    API_VERSION = "0.1.0"
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-only-insecure-key")
    DATABASE_PATH = os.environ.get("DATABASE_PATH", "codeable.db")
    # Browser origins allowed to call the API directly (comma-separated).
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.environ.get(
            "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ]
    # Minimum quiz score (percent) for a module to count as completed.
    QUIZ_PASS_PERCENTAGE = 70
    TESTING = False
    DEBUG = False


class DevelopmentConfig(Config):
    DEBUG = True


class TestingConfig(Config):
    TESTING = True


class ProductionConfig(Config):
    pass


CONFIG_BY_NAME = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
}


def get_config(name=None):
    """Return the config class for ``name`` (or CODEABLE_ENV), defaulting to development."""
    name = name or os.environ.get("CODEABLE_ENV", "development")
    return CONFIG_BY_NAME.get(name, DevelopmentConfig)
