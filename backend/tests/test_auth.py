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
