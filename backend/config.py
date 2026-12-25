from typing import Optional
import os
from dotenv import load_dotenv
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Load backend-specific env variables into os.environ for LangChain
backend_dir = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(backend_dir, ".env"))

class Settings(BaseSettings):
    jwt_secret_key: str
    database_url: str = "postgresql://user:password@localhost/dbname"
    vector_db_url: Optional[str] = None
    vector_collection_name: str = "resume_vectors"
    resend_api_key: Optional[str] = None
    webhook_secret: str = ""
    webhook_timestamp_tolerance_seconds: int = 300
    openai_api_key: Optional[str] = None
    # "production" hides /docs and allows only the jncrd.dev origins. Set
    # ENVIRONMENT=development locally to get Swagger and localhost CORS.
    environment: str = "production"
    # Chat model. gpt-3.5-turbo was shut down by OpenAI on 23 Oct 2026.
    # Reasoning tokens count toward llm_max_tokens, so keep headroom above the
    # ~350-token answers. Empty LLM_REASONING_EFFORT sends no effort at all
    # (use that for a non-reasoning model).
    llm_model: str = "gpt-6-luna"
    llm_reasoning_effort: Optional[str] = "low"
    llm_max_tokens: int = 1000
    # USD per 1M tokens for llm_model (gpt-6-luna on OpenAI's pricing page,
    # 14 Dec 2026). Update with the model. The daily cap is in US cents.
    llm_input_usd_per_mtok: float = 0.10
    llm_output_usd_per_mtok: float = 0.50
    max_daily_cents: float = 50.0
    # OTP emails (#8): at most 3 per address per hour, and this many in total per UTC day.
    otp_sends_per_address_per_hour: int = 3
    otp_daily_send_cap: int = 50
    # Visitor emails (#20) are kept this many days from sign-up, then deleted.
    # The privacy policy (frontend/src/content/privacy-policy.md) quotes this; change both.
    visitor_retention_days: int = Field(90, ge=1)

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @field_validator("database_url", "vector_db_url")
    @classmethod
    def use_psycopg_3(cls, url: Optional[str]) -> Optional[str]:
        """One Postgres driver (#17): langchain-postgres needs psycopg 3, so plain
        postgres URLs (as in the box's .env) are pointed at it too."""
        if url:
            for prefix in ("postgresql+psycopg2://", "postgresql://", "postgres://"):
                if url.startswith(prefix):
                    return "postgresql+psycopg://" + url[len(prefix):]
        return url

    @property
    def get_vector_db_url(self) -> str:
        return self.vector_db_url if self.vector_db_url else self.database_url

    @staticmethod
    def engine_args(url: str) -> dict:
        """SQLAlchemy engine options: check pooled connections before use, so the API
        recovers on its own after Postgres restarts, and give up connecting after 5 s
        instead of the OS default of about two minutes. SQLite (tests) takes neither."""
        if not url.startswith("postgres"):
            return {}
        return {"pool_pre_ping": True, "connect_args": {"connect_timeout": 5}}


settings = Settings()
