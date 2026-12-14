import threading
import time

from backend.routers import chat
from backend.rag_engine import ChatResult
from backend.tests.test_guardrails import _auth_headers


def test_slow_llm_call_does_not_block_other_requests(client, monkeypatch):
    def slow_answer(question):
        time.sleep(2)
        return ChatResult("slow answer", refused=False, llm_called=True)

    monkeypatch.setattr(chat, "get_answer", slow_answer)
    headers = _auth_headers(client, 'loop@example.com')

    asker = threading.Thread(target=lambda: client.post("/api/chat/ask", json={"question": "Q?"}, headers=headers))
    asker.start()
    time.sleep(0.3)  # let the slow call start

    started = time.monotonic()
    assert client.get("/api/health").status_code == 200
    elapsed = time.monotonic() - started
    asker.join()

    assert elapsed < 0.5, f"health check waited {elapsed:.2f}s behind the chat call"
