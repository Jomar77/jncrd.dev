from typing import Optional
import os
from dotenv import load_dotenv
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

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def get_vector_db_url(self) -> str:
        return self.vector_db_url if self.vector_db_url else self.database_url

settings = Settings()
