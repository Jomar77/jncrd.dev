import threading
import time

from backend.routers import chat
from backend.rag_engine import ChatResult


def _token(client, email):
    from backend.tests.conftest import TestingSessionLocal
    from backend.models import OTPRequest
    client.post("/api/auth/request-otp", json={"email": email})
    with TestingSessionLocal() as db:
        code = db.query(OTPRequest).filter(OTPRequest.email == email).first().otp_code
    return client.post("/api/auth/verify-otp", json={"email": email, "otp_code": code}).json()["access_token"]


def test_slow_llm_call_does_not_block_other_requests(client, monkeypatch):
    def slow_answer(question):
        time.sleep(2)
        return ChatResult("slow answer", refused=False, llm_called=True)

    monkeypatch.setattr(chat, "get_answer", slow_answer)
    headers = {"Authorization": f"Bearer {_token(client, 'loop@example.com')}"}

    asker = threading.Thread(target=lambda: client.post("/api/chat/ask", json={"question": "Q?"}, headers=headers))
    asker.start()
    time.sleep(0.3)  # let the slow call start

    started = time.monotonic()
    assert client.get("/api/health").status_code == 200
    elapsed = time.monotonic() - started
    asker.join()

    assert elapsed < 0.5, f"health check waited {elapsed:.2f}s behind the chat call"
