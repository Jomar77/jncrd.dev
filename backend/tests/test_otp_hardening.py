"""#8: hashed OTP codes, send caps, and no visitor row before verification."""
from unittest.mock import patch

import resend

from backend.config import settings
from backend.models import OTPRequest, Visitor
from backend.routers import auth
from backend.tests.conftest import TestingSessionLocal, request_code


def _rows(model, email):
    db = TestingSessionLocal()
    try:
        return db.query(model).filter(model.email == email).all()
    finally:
        db.close()


def test_the_database_never_holds_the_plain_code(client):
    code = request_code(client, "hash@example.com", code="654321")
    rows = _rows(OTPRequest, "hash@example.com")
    assert rows
    for row in rows:
        stored = {str(v) for v in vars(row).values()}
        assert code not in stored
        assert not any(code in v for v in stored)


def test_a_hashed_code_still_verifies(client):
    code = request_code(client, "verifyhash@example.com")
    resp = client.post("/api/auth/verify-otp", json={"email": "verifyhash@example.com", "otp_code": code})
    assert resp.status_code == 200


def test_the_hash_depends_on_the_email():
    assert auth.code_hash("a@example.com", "123456") != auth.code_hash("b@example.com", "123456")


def test_a_fourth_send_to_one_address_within_an_hour_sends_no_email(client, monkeypatch):
    monkeypatch.setattr(resend, "api_key", "re_test_key")
    sent = []
    monkeypatch.setattr(resend.Emails, "send", lambda payload: sent.append(payload) or {"id": "x"})
    responses = [client.post("/api/auth/request-otp", json={"email": "capped4@example.com"}) for _ in range(4)]
    assert [r.status_code for r in responses] == [200] * 4
    # Same answer when capped, so the cap can't be used to probe addresses.
    assert len({r.text for r in responses}) == 1
    assert len(sent) == 3
    assert len(_rows(OTPRequest, "capped4@example.com")) == 3


def test_the_daily_total_cap_stops_all_sends(client, monkeypatch):
    monkeypatch.setattr(settings, "otp_daily_send_cap", 2)
    monkeypatch.setattr(resend, "api_key", "re_test_key")
    sent = []
    monkeypatch.setattr(resend.Emails, "send", lambda payload: sent.append(payload) or {"id": "x"})
    for i in range(3):
        assert client.post("/api/auth/request-otp", json={"email": f"day{i}@example.com"}).status_code == 200
    assert len(sent) == 2


def test_requesting_a_code_creates_no_visitor_row(client):
    request_code(client, "neververified@example.com")
    assert _rows(Visitor, "neververified@example.com") == []


def test_verifying_creates_the_visitor(client):
    code = request_code(client, "newvisitor@example.com")
    client.post("/api/auth/verify-otp", json={"email": "newvisitor@example.com", "otp_code": code})
    visitors = _rows(Visitor, "newvisitor@example.com")
    assert len(visitors) == 1 and visitors[0].is_verified


def test_cleanup_removes_codes_older_than_the_ten_minute_expiry(client):
    from datetime import datetime, timedelta, timezone

    from backend import main

    request_code(client, "old@example.com")
    db = TestingSessionLocal()
    row = db.query(OTPRequest).filter(OTPRequest.email == "old@example.com").one()
    row.created_at = datetime.now(timezone.utc) - timedelta(minutes=11)
    db.commit()
    db.close()
    with patch.object(main, "SessionLocal", TestingSessionLocal):
        main._delete_expired_otps()
    assert _rows(OTPRequest, "old@example.com") == []


def test_a_refused_send_keeps_no_record_of_the_address():
    caps = auth.SendCaps()
    with patch.object(settings, "otp_daily_send_cap", 0):
        assert not caps.allow("refused@example.com")
    assert caps._recent == {}


def test_hitting_the_daily_cap_logs_one_warning():
    # Patched directly: alembic's fileConfig disables existing loggers, so caplog misses them.
    caps = auth.SendCaps()
    with patch.object(settings, "otp_daily_send_cap", 1), patch.object(auth.logger, "warning") as warning:
        assert caps.allow("first@example.com")
        assert not caps.allow("second@example.com")
        assert not caps.allow("third@example.com")
    assert warning.call_count == 1


def test_a_visitor_created_by_a_parallel_verify_still_verifies(client):
    """Two verifies racing: the other one inserts the visitor between our lookup and commit."""
    email = "race@example.com"
    code = request_code(client, email)
    from sqlalchemy.orm import Session

    original_add = Session.add
    raced = []

    def add_after_a_rival_insert(self, obj, *a, **k):
        if isinstance(obj, Visitor) and obj.email == email and not raced:
            raced.append(True)
            rival = TestingSessionLocal()
            rival.add(Visitor(email=email, questions_asked=0))
            rival.commit()
            rival.close()
        return original_add(self, obj, *a, **k)

    with patch.object(Session, "add", add_after_a_rival_insert):
        resp = client.post("/api/auth/verify-otp", json={"email": email, "otp_code": code})
    assert resp.status_code == 200
    rows = _rows(Visitor, email)
    assert len(rows) == 1 and rows[0].is_verified
