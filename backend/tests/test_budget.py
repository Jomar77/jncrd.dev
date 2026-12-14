import pytest

from backend import models
from backend.config import settings
from backend.rag_engine import ChatResult, get_answer
from backend.routers import chat
from backend.routers.chat import cost_cents, get_today_date_str
from backend.tests.conftest import TestingSessionLocal
from backend.tests.test_guardrails import _auth_headers, _patch_rag


def test_cost_from_token_counts(monkeypatch):
    monkeypatch.setattr(settings, "llm_input_usd_per_mtok", 0.10)
    monkeypatch.setattr(settings, "llm_output_usd_per_mtok", 0.50)
    # 2,000 in + 400 out = $0.0002 + $0.0002 = 0.04 cents
    assert cost_cents(2000, 400) == pytest.approx(0.04)


def test_no_usage_reported_is_never_free():
    assert cost_cents(0, 0) == cost_cents(chat.FALLBACK_INPUT_TOKENS, settings.llm_max_tokens) > 0


def test_get_answer_reads_token_usage(monkeypatch):
    fake_llm = _patch_rag(monkeypatch, llm_content="Jomar knows React.")
    fake_llm.invoke.return_value.usage_metadata = {"input_tokens": 1200, "output_tokens": 300, "total_tokens": 1500}
    result = get_answer("What does Jomar know?")
    assert (result.input_tokens, result.output_tokens) == (1200, 300)


def test_each_answer_adds_its_cost_to_the_day(client, monkeypatch):
    monkeypatch.setattr(chat, "get_answer",
                        lambda q: ChatResult("answer", False, True, input_tokens=1000, output_tokens=200))
    with TestingSessionLocal() as db:
        db.query(models.DailyUsage).filter(models.DailyUsage.date == get_today_date_str()).delete()
        db.commit()
    headers = _auth_headers(client, "budget@example.com")
    for _ in range(2):
        assert client.post("/api/chat/ask", json={"question": "Q?"}, headers=headers).status_code == 200
    with TestingSessionLocal() as db:
        total = db.query(models.DailyUsage).filter(models.DailyUsage.date == get_today_date_str()).one().total_cost_cents
    assert total == pytest.approx(2 * cost_cents(1000, 200))
