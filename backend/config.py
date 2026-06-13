from typing import Optional
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    jwt_secret_key: str = "your-super-secret-key-please-change-in-prod"
    database_url: str = "postgresql://user:password@localhost/dbname"
    vector_db_url: Optional[str] = None
    vector_collection_name: str = "resume_vectors"
    resend_api_key: Optional[str] = None
    webhook_secret: str = ""
    webhook_timestamp_tolerance_seconds: int = 300
    openai_api_key: Optional[str] = None

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def get_vector_db_url(self) -> str:
        return self.vector_db_url if self.vector_db_url else self.database_url

settings = Settings()
