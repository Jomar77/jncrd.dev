import hashlib
import hmac
import json
import time

from backend.routers import chat, sync

SECRET_TEXT = "db password=hunter2 at 10.0.0.5"


def _boom(*args, **kwargs):
    raise RuntimeError(SECRET_TEXT)


def _token(client, email):
    from backend.tests.conftest import TestingSessionLocal
    from backend.models import OTPRequest
    client.post("/api/auth/request-otp", json={"email": email})
    with TestingSessionLocal() as db:
        code = db.query(OTPRequest).filter(OTPRequest.email == email).first().otp_code
    return client.post("/api/auth/verify-otp", json={"email": email, "otp_code": code}).json()["access_token"]


def test_chat_error_hides_exception_text(client, monkeypatch):
    monkeypatch.setattr(chat, "get_answer", _boom)
    headers = {"Authorization": f"Bearer {_token(client, 'internals@example.com')}"}
    r = client.post("/api/chat/ask", json={"question": "Q?"}, headers=headers)
    assert r.status_code == 500
    assert SECRET_TEXT not in r.text
    assert r.headers["X-Request-ID"] in r.json()["detail"]


def test_sync_error_hides_exception_text(client, monkeypatch):
    monkeypatch.setattr(sync, "process_and_embed_resume", _boom)
    monkeypatch.setattr(sync, "WEBHOOK_SECRET", "testsecret")
    profile = {"name": "T", "jobTitle": "T", "summary": "T", "avoidIndustries": [], "workType": "T"}
    lists = ["workHistory", "achievements", "techDepths", "softSkills", "interviewStories", "skillProfiles"]
    body = json.dumps({"version": 1, "data": {"profile": profile, **{k: [] for k in lists}}}).encode()
    sig = "sha256=" + hmac.new(b"testsecret", body, hashlib.sha256).hexdigest()
    r = client.post("/api/sync/resume", content=body,
                    headers={"x-webhook-signature": sig, "x-webhook-timestamp": str(int(time.time()))})
    assert r.status_code == 500
    assert SECRET_TEXT not in r.text
    assert r.headers["X-Request-ID"] in r.json()["detail"]


def test_docs_hidden_in_production(client):
    # Settings default to production; tests don't set ENVIRONMENT.
    for path in ("/docs", "/redoc", "/openapi.json"):
        assert client.get(path).status_code == 404
