import pytest
import sys
import os
from unittest.mock import MagicMock

# We no longer override the DATABASE_URL, so tests run against the real DB
os.environ["DATABASE_URL"] = "sqlite:///./test_app.db"
os.environ["VECTOR_DB_URL"] = "sqlite:///./test_app.db"

# Mock OpenAI and PGVector before it gets imported so tests don't make real API calls or DB connections
sys.modules['langchain_openai'] = MagicMock()
sys.modules['langchain_postgres'] = MagicMock()
sys.modules['langchain_postgres.vectorstores'] = MagicMock()

# Mock Resend so tests never send real emails, regardless of whether a real
# RESEND_API_KEY is set in the environment running pytest.
import resend
resend.Emails.send = MagicMock(return_value={"id": "test-mock-email-id"})

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.main import app
from backend.database import Base, get_db
from backend.routers import chat

# Setup an in-memory SQLite database for testing
SQLALCHEMY_DATABASE_URL = "sqlite:///./test_app.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

# Mock the RAG engine so it doesn't try to connect to PGVector/OpenAI
def override_get_answer(question: str):
    from backend.rag_engine import ChatResult
    return ChatResult("This is a mocked answer for testing.", refused=False, llm_called=True)

# Apply the overrides
app.dependency_overrides[get_db] = override_get_db
# To mock a specific module function imported in another module, 
# it's usually easier to use pytest-mock or monkeypatch in the test itself.

def _alembic_upgrade():
    from alembic import command
    from alembic.config import Config

    backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    cfg = Config(os.path.join(backend_dir, "alembic.ini"))
    cfg.set_main_option("script_location", os.path.join(backend_dir, "alembic"))
    command.upgrade(cfg, "head")


@pytest.fixture(scope="session")
def setup_db():
    # Build the test db with the real migrations, as the app's startup does. Startup
    # no longer falls back to create_all (#12), so a create_all schema without
    # alembic_version would make every TestClient fail to start.
    Base.metadata.drop_all(bind=engine)
    with engine.begin() as conn:
        conn.exec_driver_sql("DROP TABLE IF EXISTS alembic_version")
    _alembic_upgrade()
    yield
    Base.metadata.drop_all(bind=engine)
    with engine.begin() as conn:
        conn.exec_driver_sql("DROP TABLE IF EXISTS alembic_version")

@pytest.fixture
def client(setup_db):
    with TestClient(app) as c:
        yield c

def request_code(client, email, code="123456"):
    """Request an OTP for email and return the code that was sent.

    The database holds only a hash of the code (#8), so tests fix the code instead
    of reading it back.
    """
    from unittest.mock import patch

    with patch("backend.routers.auth.secrets.randbelow", return_value=int(code) - 100000):
        resp = client.post("/api/auth/request-otp", json={"email": email})
    assert resp.status_code == 200
    return code


@pytest.fixture(autouse=True)
def reset_otp_send_caps():
    from backend.routers import auth

    auth.send_caps.reset()
    yield


@pytest.fixture
def mock_rag(monkeypatch):
    monkeypatch.setattr(chat, "get_answer", override_get_answer)

# The per-IP rate limits (e.g. 5/min on request-otp) are shared across the
# whole suite because TestClient always uses the same client IP; reset between
# tests so results don't depend on test order.
@pytest.fixture(autouse=True)
def reset_rate_limiter():
    from backend.limiter import limiter
    limiter.reset()
    yield
