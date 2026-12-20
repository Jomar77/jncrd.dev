"""#10: a daily canary call, plus real answers, tell readiness whether the model still works."""
import asyncio
from datetime import datetime, timedelta, timezone

import pytest

from backend import llm_health, models, rag_engine
from backend.database import SessionLocal
from backend.routers import health
from backend.routers.chat import cost_cents, get_today_date_str


class FakeResponse:
    content = "OK"
    usage_metadata = {"input_tokens": 20, "output_tokens": 30}


class ModelGone(Exception):
    pass


def fail(*args, **kwargs):
    raise ModelGone("model gpt-x does not exist for key sk-secret")


@pytest.fixture(autouse=True)
def fresh_record():
    llm_health.reset()
    yield
    llm_health.reset()


@pytest.fixture
def resume_loaded(monkeypatch):
    monkeypatch.setattr(health, "resume_chunk_count", lambda: 12)


def ready(client):
    return client.get("/api/health/ready")


def test_failed_canary_turns_ready_red_and_a_later_success_clears_it(client, resume_loaded, monkeypatch):
    monkeypatch.setattr(rag_engine.llm, "invoke", fail)
    llm_health.run_canary()
    resp = ready(client)
    assert resp.status_code == 503
    assert resp.json() == {"status": "unavailable", "failed": ["llm"]}
    assert "sk-secret" not in resp.text

    monkeypatch.setattr(rag_engine.llm, "invoke", lambda *a, **k: FakeResponse())
    llm_health.run_canary()
    assert ready(client).status_code == 200


def test_canary_sends_a_fixed_prompt_with_a_tiny_output_cap(client, monkeypatch):
    calls = []
    monkeypatch.setattr(rag_engine.llm, "invoke", lambda prompt, **k: calls.append((prompt, k)) or FakeResponse())
    llm_health.run_canary()
    llm_health.run_canary()
    assert len(calls) == 2
    assert calls[0] == calls[1]
    prompt, kwargs = calls[0]
    assert prompt == llm_health.CANARY_PROMPT
    assert 0 < kwargs["max_tokens"] <= 64


def test_canary_cost_counts_toward_the_daily_budget(client, monkeypatch):
    def spent():
        with SessionLocal() as db:
            row = db.query(models.DailyUsage).filter(models.DailyUsage.date == get_today_date_str()).first()
            return row.total_cost_cents if row else 0.0

    before = spent()
    monkeypatch.setattr(rag_engine.llm, "invoke", lambda *a, **k: FakeResponse())
    llm_health.run_canary()
    assert spent() == pytest.approx(before + cost_cents(20, 30))


def test_real_answers_update_the_same_record(client, resume_loaded, monkeypatch):
    class NoDocs:
        def invoke(self, question):
            return []

    monkeypatch.setattr(rag_engine, "get_retriever", lambda: NoDocs())
    monkeypatch.setattr(rag_engine.llm, "invoke", fail)
    with pytest.raises(ModelGone):
        rag_engine.get_answer("What did Jomar build at his last job?")
    assert ready(client).json()["failed"] == ["llm"]

    monkeypatch.setattr(rag_engine.llm, "invoke", lambda *a, **k: FakeResponse())
    rag_engine.get_answer("What did Jomar build at his last job?")
    assert ready(client).status_code == 200


def test_a_success_older_than_26_hours_is_not_ready(client, resume_loaded):
    llm_health.record_success(now=datetime.now(timezone.utc) - timedelta(hours=27))
    assert ready(client).json()["failed"] == ["llm"]
    llm_health.record_success(now=datetime.now(timezone.utc) - timedelta(hours=25))
    assert ready(client).status_code == 200


def test_no_outcome_yet_is_ready_until_26_hours_after_start(client, resume_loaded, monkeypatch):
    assert ready(client).status_code == 200
    monkeypatch.setattr(llm_health, "_started", datetime.now(timezone.utc) - timedelta(hours=27))
    assert ready(client).json()["failed"] == ["llm"]


def loop_with(monkeypatch, run, on_sleep=None, max_sleeps=5):
    sleeps = []

    async def fake_sleep(seconds):
        sleeps.append(seconds)
        if on_sleep:
            on_sleep(len(sleeps))
        if len(sleeps) >= max_sleeps:
            raise asyncio.CancelledError

    monkeypatch.setattr(llm_health.asyncio, "sleep", fake_sleep)
    monkeypatch.setattr(llm_health, "run_canary", run)
    with pytest.raises(asyncio.CancelledError):
        asyncio.run(llm_health.canary_loop())
    return sleeps


def test_loop_waits_a_minute_then_checks_every_15_minutes_and_survives_errors(monkeypatch):
    runs = []

    def run():
        runs.append(1)
        raise RuntimeError("unexpected")

    sleeps = loop_with(monkeypatch, run, max_sleeps=4)
    assert sleeps == [60, 15 * 60, 15 * 60, 15 * 60]
    assert len(runs) == 3  # nothing recorded yet, so every check calls


def test_loop_retries_a_failed_canary_then_rests_after_a_success(monkeypatch):
    outcomes = iter([False, True])
    runs = []

    def run():
        runs.append(1)
        if next(outcomes):
            llm_health.record_success()
        else:
            llm_health.record_failure(ModelGone())

    loop_with(monkeypatch, run, max_sleeps=5)
    assert len(runs) == 2


def test_a_visitors_failed_call_is_rechecked_within_15_minutes(monkeypatch):
    llm_health.record_success()
    runs = []

    def visitor_call_fails(sleep_count):
        if sleep_count == 2:
            llm_health.record_failure(ModelGone())

    def run():
        runs.append(1)
        llm_health.record_success()

    sleeps = loop_with(monkeypatch, run, on_sleep=visitor_call_fails, max_sleeps=4)
    assert sleeps == [60, 15 * 60, 15 * 60, 15 * 60]
    assert len(runs) == 1


def test_canary_is_due_again_a_day_after_the_last_success():
    now = datetime.now(timezone.utc)
    llm_health.record_success(now=now - timedelta(hours=23))
    assert not llm_health.canary_due(now)
    llm_health.record_success(now=now - timedelta(hours=24, minutes=1))
    assert llm_health.canary_due(now)
