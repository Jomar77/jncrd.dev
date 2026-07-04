import pytest
from backend.models import Visitor, OTPRequest
from backend.database import get_db

def test_request_otp(client):
    response = client.post("/api/auth/request-otp", json={"email": "test@example.com"})
    assert response.status_code == 200
    assert response.json() == {"message": "OTP sent to email"}

def test_verify_otp(client):
    # First request an OTP
    client.post("/api/auth/request-otp", json={"email": "verify@example.com"})
    
    # We need to dig into the DB to find the OTP since it's not returned (unless DEV mode is printed to stdout)
    # For testing, let's query the DB override
    from backend.tests.conftest import TestingSessionLocal
    db = TestingSessionLocal()
    otp_record = db.query(OTPRequest).filter(OTPRequest.email == "verify@example.com").first()
    otp_code = otp_record.otp_code
    db.close()

    # Now verify it
    response = client.post("/api/auth/verify-otp", json={"email": "verify@example.com", "otp_code": otp_code})
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    
def test_verify_otp_invalid(client):
    response = client.post("/api/auth/verify-otp", json={"email": "test@example.com", "otp_code": "000000"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid OTP"

def test_verify_otp_lockout(client):
    # Request OTP
    client.post("/api/auth/request-otp", json={"email": "lockout@example.com"})

    from backend.tests.conftest import TestingSessionLocal
    db = TestingSessionLocal()
    otp_record = db.query(OTPRequest).filter(OTPRequest.email == "lockout@example.com").first()
    correct_otp = otp_record.otp_code
    db.close()

    # Fail 4 times
    for _ in range(4):
        response = client.post("/api/auth/verify-otp", json={"email": "lockout@example.com", "otp_code": "000000"})
        assert response.status_code == 400
        assert response.json()["detail"] == "Invalid OTP"

    # 5th failure should trigger lockout
    response = client.post("/api/auth/verify-otp", json={"email": "lockout@example.com", "otp_code": "000000"})
    assert response.status_code == 400
    assert response.json()["detail"] == "Too many failed attempts. Please request a new OTP."

    # This test exercises the per-OTP brute-force lockout, which is separate from
    # the 5/day per-IP rate limit on verify-otp. The 6 verify calls here would
    # otherwise trip that daily cap; reset the limiter so this final call reaches
    # the handler and asserts the application-level lockout behaviour.
    from backend.limiter import limiter
    limiter.reset()

    # Correct OTP should now fail because it's locked out / marked as used
    response = client.post("/api/auth/verify-otp", json={"email": "lockout@example.com", "otp_code": correct_otp})
    assert response.status_code == 400
    # Since it is marked is_used=True, it will either be "No active OTP found" or "Too many failed attempts" (depending on DB query filter)
    # The filter has is_used == False, so "No active OTP found" will be raised.
    assert response.json()["detail"] == "No active OTP found"

def test_delete_my_data(client):
    # Setup a verified user
    client.post("/api/auth/request-otp", json={"email": "delete_me@example.com"})
    
    from backend.tests.conftest import TestingSessionLocal
    db = TestingSessionLocal()
    otp_record = db.query(OTPRequest).filter(OTPRequest.email == "delete_me@example.com").first()
    otp_code = otp_record.otp_code
    db.close()

    res = client.post("/api/auth/verify-otp", json={"email": "delete_me@example.com", "otp_code": otp_code})
    access_token = res.json()["access_token"]
    
    # Verify data exists
    db = TestingSessionLocal()
    assert db.query(Visitor).filter(Visitor.email == "delete_me@example.com").count() == 1
    assert db.query(OTPRequest).filter(OTPRequest.email == "delete_me@example.com").count() > 0
    db.close()
    
    # Call delete endpoint
    headers = {"Authorization": f"Bearer {access_token}"}
    del_res = client.delete("/api/auth/me", headers=headers)
    assert del_res.status_code == 200
    
    # Verify data is deleted
    db = TestingSessionLocal()
    assert db.query(Visitor).filter(Visitor.email == "delete_me@example.com").count() == 0
    assert db.query(OTPRequest).filter(OTPRequest.email == "delete_me@example.com").count() == 0
    db.close()
