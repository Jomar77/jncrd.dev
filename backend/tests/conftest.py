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
def override_get_answer(question: str) -> str:
    return "This is a mocked answer for testing."

# Apply the overrides
app.dependency_overrides[get_db] = override_get_db
# To mock a specific module function imported in another module, 
# it's usually easier to use pytest-mock or monkeypatch in the test itself.

@pytest.fixture(scope="session")
def setup_db():
    # Create the test db
    Base.metadata.create_all(bind=engine)
    yield
    # Drop it after tests
    Base.metadata.drop_all(bind=engine)

@pytest.fixture
def client(setup_db):
    with TestClient(app) as c:
        yield c

@pytest.fixture
def mock_rag(monkeypatch):
    monkeypatch.setattr(chat, "get_answer", override_get_answer)
