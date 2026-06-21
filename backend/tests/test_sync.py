import time
import hmac
import hashlib
import json

def test_sync_resume_missing_headers(client, monkeypatch):
    from backend.routers import sync
    monkeypatch.setattr(sync, "WEBHOOK_SECRET", "testsecret")
    response = client.post("/api/sync/resume", json={"version": 1})
    assert response.status_code == 401

def test_sync_resume_valid_signature(client, monkeypatch):
    # Mock process_and_embed_resume to do nothing
    from backend.routers import sync
    monkeypatch.setattr(sync, "process_and_embed_resume", lambda x: None)
    
    # Set the webhook secret for the test
    monkeypatch.setattr(sync, "WEBHOOK_SECRET", "testsecret")
    
    payload = {
        "version": 1,
        "data": {
            "profile": {
                "name": "Test",
                "jobTitle": "Test",
                "summary": "Test",
                "avoidIndustries": [],
                "workType": "Test"
            },
            "workHistory": [],
            "achievements": [],
            "techDepths": [],
            "softSkills": [],
            "interviewStories": [],
            "skillProfiles": []
        }
    }
    body = json.dumps(payload).encode("utf-8")
    
    timestamp = str(int(time.time()))
    
    expected_mac = hmac.new(
        b"testsecret",
        msg=body,
        digestmod=hashlib.sha256
    ).hexdigest()
    
    signature = f"sha256={expected_mac}"
    
    response = client.post(
        "/api/sync/resume",
        content=body,
        headers={
            "x-webhook-signature": signature,
            "x-webhook-timestamp": timestamp
        }
    )
    assert response.status_code == 200
    assert response.json()["status"] == "success"
