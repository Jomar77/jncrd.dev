"""#9: liveness says the process is up; readiness says the chatbot can answer."""
import pytest
from sqlalchemy.exc import OperationalError

from backend.database import get_db
from backend.main import app
from backend.routers import health


@pytest.fixture
def resume_loaded(monkeypatch):
    monkeypatch.setattr(health, "resume_chunk_count", lambda: 12)


def test_live_needs_nothing(client, monkeypatch):
    def boom():
        raise AssertionError("live must not touch the resume store")

    monkeypatch.setattr(health, "resume_chunk_count", boom)
    for path in ("/api/health/live", "/api/health"):
        resp = client.get(path)
        assert resp.status_code == 200
        assert resp.json()["status"] == "ok"


def test_ready_when_db_answers_and_resume_is_loaded(client, resume_loaded):
    resp = client.get("/api/health/ready")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ready", "failed": []}


def test_ready_is_503_when_the_db_session_raises(client, resume_loaded):
    class BrokenSession:
        def execute(self, *a, **k):
            raise OperationalError("SELECT 1", {}, Exception("password=secret host down"))

        def close(self):
            pass

    def broken_db():
        yield BrokenSession()

    saved = app.dependency_overrides.get(get_db)
    app.dependency_overrides[get_db] = broken_db
    try:
        resp = client.get("/api/health/ready")
    finally:
        app.dependency_overrides[get_db] = saved
    assert resp.status_code == 503
    body = resp.json()
    assert body == {"status": "unavailable", "failed": ["database"]}
    assert "secret" not in resp.text


def test_ready_is_503_when_the_resume_collection_is_empty(client, monkeypatch):
    monkeypatch.setattr(health, "resume_chunk_count", lambda: 0)
    resp = client.get("/api/health/ready")
    assert resp.status_code == 503
    assert resp.json() == {"status": "unavailable", "failed": ["resume_data"]}


def test_ready_is_503_when_the_resume_store_cannot_be_read(client, monkeypatch):
    def boom():
        raise RuntimeError("connection refused")

    monkeypatch.setattr(health, "resume_chunk_count", boom)
    resp = client.get("/api/health/ready")
    assert resp.status_code == 503
    assert resp.json()["failed"] == ["resume_data"]
    assert "refused" not in resp.text


def test_health_endpoints_are_not_rate_limited(client, resume_loaded):
    for path in ("/api/health/live", "/api/health/ready"):
        assert all(client.get(path).status_code == 200 for _ in range(25))
