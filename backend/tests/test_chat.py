import pytest

def test_chat_unauthorized(client):
    # Sending without JWT
    response = client.post("/api/chat/ask", json={"question": "What is Jomar's background?"})
    assert response.status_code == 401

def test_chat_authorized(client, mock_rag):
    # 1. Request OTP
    client.post("/api/auth/request-otp", json={"email": "chatuser@example.com"})
    
    # 2. Get OTP code from DB
    from backend.tests.conftest import TestingSessionLocal
    from backend.models import OTPRequest
    db = TestingSessionLocal()
    otp_record = db.query(OTPRequest).filter(OTPRequest.email == "chatuser@example.com").first()
    otp_code = otp_record.otp_code
    db.close()

    # 3. Verify OTP and get Token
    auth_resp = client.post("/api/auth/verify-otp", json={"email": "chatuser@example.com", "otp_code": otp_code})
    token = auth_resp.json()["access_token"]
    
    headers = {"Authorization": f"Bearer {token}"}

    # 4. Ask a question
    response = client.post("/api/chat/ask", json={"question": "What is his background?"}, headers=headers)
    
    assert response.status_code == 200
    data = response.json()
    assert data["answer"] == "This is a mocked answer for testing."
    assert data["questions_remaining"] == 2

    # 5. Exhaust the limit
    client.post("/api/chat/ask", json={"question": "Q2?"}, headers=headers)
    client.post("/api/chat/ask", json={"question": "Q3?"}, headers=headers)
    
    # 6. Should be blocked on 4th question
    response = client.post("/api/chat/ask", json={"question": "Q4?"}, headers=headers)
    assert response.status_code == 403
    assert "limit" in response.json()["detail"]
