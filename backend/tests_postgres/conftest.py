"""Tests that run against a real Postgres + pgvector, the way production does.

They need TEST_DATABASE_URL (a throwaway database; the tests drop and recreate its
public schema) and are skipped without it, so local `pytest` runs stay fast. Run
them on their own: `pytest tests_postgres`. backend/tests/conftest.py replaces
langchain_postgres with a mock, so in a combined run these tests skip themselves.
"""
import os
import sys
from unittest.mock import MagicMock

import pytest

TEST_DATABASE_URL = os.environ.get("TEST_DATABASE_URL")
if TEST_DATABASE_URL and TEST_DATABASE_URL.startswith(("postgresql://", "postgres://")):
    # The app has one Postgres driver, psycopg 3 (#17); backend.config rewrites
    # plain URLs the same way.
    TEST_DATABASE_URL = "postgresql+psycopg://" + TEST_DATABASE_URL.split("://", 1)[1]

if TEST_DATABASE_URL:
    # backend.config reads these on import (alembic/env.py uses settings.database_url).
    os.environ["DATABASE_URL"] = TEST_DATABASE_URL
    os.environ["VECTOR_DB_URL"] = TEST_DATABASE_URL
    os.environ.setdefault("JWT_SECRET_KEY", "test-only-jwt-secret-key-not-a-real-secret-32b")


def pytest_configure(config):
    config.addinivalue_line("markers", "postgres: needs TEST_DATABASE_URL (real Postgres + pgvector)")


def pytest_collection_modifyitems(config, items):
    if not TEST_DATABASE_URL:
        if os.environ.get("REQUIRE_POSTGRES"):
            # CI's Postgres job sets this so a missing URL fails instead of skipping green.
            raise pytest.UsageError("REQUIRE_POSTGRES is set but TEST_DATABASE_URL is not")
        reason = "TEST_DATABASE_URL is not set"
    elif isinstance(sys.modules.get("langchain_postgres"), MagicMock):
        reason = "langchain_postgres is mocked by tests/conftest.py; run `pytest tests_postgres` on its own"
    else:
        return
    for item in items:
        if "postgres" in item.keywords:
            item.add_marker(pytest.mark.skip(reason=reason))


@pytest.fixture
def vector_url(empty_db):
    """The test database URL with the psycopg 3 driver, which langchain-postgres needs."""
    scheme, rest = empty_db.split("://", 1)
    return f"postgresql+psycopg://{rest}" if scheme in ("postgres", "postgresql") else empty_db


@pytest.fixture
def empty_db():
    """A database with an empty public schema."""
    from sqlalchemy import create_engine, text
    from sqlalchemy.engine import make_url

    # This wipes the database, so refuse anything that isn't named as a test database
    # (e.g. the compose dev DB, jncrd_dev).
    db_name = make_url(TEST_DATABASE_URL).database or ""
    if "test" not in db_name:
        pytest.fail(f"TEST_DATABASE_URL must point at a throwaway database with 'test' in its name, not {db_name!r}")

    engine = create_engine(TEST_DATABASE_URL)
    with engine.begin() as conn:
        conn.execute(text("DROP SCHEMA public CASCADE"))
        conn.execute(text("CREATE SCHEMA public"))
    engine.dispose()
    yield TEST_DATABASE_URL


class FixedEmbeddings:
    """Fake embeddings: fixed 3-d vectors keyed by text, no OpenAI calls."""

    def __init__(self, vectors):
        self.vectors = vectors
        self.calls = []

    def embed_documents(self, texts):
        self.calls.append(list(texts))
        return [self.vectors[t] for t in texts]

    def embed_query(self, text):
        return self.vectors[text]


@pytest.fixture
def fixed_embeddings():
    return FixedEmbeddings
