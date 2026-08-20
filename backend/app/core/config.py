"""
RecoverAI - Application Configuration
Manages environment variables, security keys, Razorpay credentials, and LLM configuration.
"""

import os
from typing import List
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "RecoverAI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # Security & JWT
    SECRET_KEY: str = "recoverai_super_secret_jwt_key_razorpay_fintech_2026_x99"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Database
    DATABASE_URL: str = "sqlite:///./recoverai.db"

    # Razorpay Test Mode Credentials
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""
    RAZORPAY_WEBHOOK_SECRET: str = "sample_webhook_secret_test_xyz123"

    # LLM Configuration
    LLM_PROVIDER: str = "mock"  # "openai", "azure", "mock"
    LLM_API_KEY: str = ""
    LLM_MODEL: str = "gpt-4o-mini"
    LLM_TEMPERATURE: float = 0.2

    # Agent / Human-in-the-loop Guardrails
    AUTO_ACTION_MAX_AMOUNT: float = 5000.0  # INR: under ₹5,000 auto allowed
    HUMAN_APPROVAL_THRESHOLD: float = 50000.0  # INR: over ₹50,000 mandatory approval
    AGENT_ENABLED: bool = True
    AUTO_ACTIONS_ENABLED: bool = True
    MAX_RETRY_ATTEMPTS: int = 3
    REMINDER_INTERVAL_DAYS: int = 2

    # Demo Mode
    DEMO_MODE: bool = True

    # CORS
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://localhost:5000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5000",
        "*"
    ]

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
