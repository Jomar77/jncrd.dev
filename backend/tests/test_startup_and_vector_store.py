"""#12: fail loudly on a broken migration, and build the vector store on first use."""
import importlib

import pytest
from fastapi.testclient import TestClient

from backend import main, rag_engine


def test_failed_migration_stops_startup_instead_of_create_all(monkeypatch):
    def broken_upgrade(*args, **kwargs):
        raise RuntimeError("migration exploded")

    created = []
    monkeypatch.setattr(main.command, "upgrade", broken_upgrade)
    monkeypatch.setattr(main.Base.metadata, "create_all", lambda *a, **k: created.append(True))
    with pytest.raises(RuntimeError, match="migration exploded"):
        with TestClient(main.app):
            pass
    assert created == []


def test_importing_rag_engine_opens_no_vector_store():
    rag_engine.PGVector.reset_mock()
    importlib.reload(rag_engine)
    assert rag_engine.PGVector.call_count == 0


def test_vector_store_is_built_once_and_retried_after_a_failure(monkeypatch):
    importlib.reload(rag_engine)
    monkeypatch.setattr(rag_engine, "_vectorstore", None)
    store = object()
    attempts = []

    def flaky(**kwargs):
        attempts.append(kwargs)
        if len(attempts) == 1:
            raise ConnectionError("db still starting")
        return store

    monkeypatch.setattr(rag_engine, "PGVector", flaky)
    with pytest.raises(ConnectionError):
        rag_engine.get_vectorstore()
    assert rag_engine.get_vectorstore() is store
    assert rag_engine.get_vectorstore() is store
    assert len(attempts) == 2


def test_ready_reports_vector_store_until_it_connects(client, monkeypatch):
    from backend.routers import health

    def unreachable():
        raise ConnectionError("password=secret")

    monkeypatch.setattr(rag_engine, "get_vectorstore", unreachable)
    monkeypatch.setattr(health, "resume_chunk_count", lambda: 12)
    resp = client.get("/api/health/ready")
    assert resp.status_code == 503
    assert resp.json()["failed"] == ["vector_store"]
    assert "secret" not in resp.text
