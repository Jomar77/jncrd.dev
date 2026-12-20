"""Whether the chat model still answers (#10).

Without visitors nothing notices a retired model, a revoked key or an empty
billing balance. A tiny canary call runs a minute after startup. After that
the loop wakes every 15 minutes and calls again when the last outcome is a
failure, or nothing has succeeded for a day. Real answers update the same
record, so a busy day needs no canary, and a visitor's failed call is
rechecked within 15 minutes instead of keeping readiness red until tomorrow.

Readiness fails when the last outcome is an error, or when there has been no
success for 26 hours. Only the error's class name is kept; its text can carry
keys or model names. The record lives in this process, which is fine with the
Dockerfile's single uvicorn worker; with --workers each worker keeps its own.
"""
import asyncio
import logging
import threading
from datetime import datetime, timedelta, timezone
from typing import NamedTuple, Optional

from sqlalchemy.exc import IntegrityError

logger = logging.getLogger(__name__)

CANARY_PROMPT = "Reply with the single word OK."
CANARY_MAX_TOKENS = 64
FIRST_DELAY_SECONDS = 60
INTERVAL_SECONDS = 24 * 3600
CHECK_SECONDS = 15 * 60
# Used when the API reports no usage, so the canary is priced at its own size.
CANARY_INPUT_TOKENS = 20
STALE_AFTER = timedelta(hours=26)


class Outcome(NamedTuple):
    ok: bool
    error: Optional[str]
    at: datetime


_lock = threading.Lock()
_last: Optional[Outcome] = None
_started = datetime.now(timezone.utc)


def _now() -> datetime:
    return datetime.now(timezone.utc)


def record_success(now: Optional[datetime] = None) -> None:
    global _last
    with _lock:
        _last = Outcome(True, None, now or _now())


def record_failure(exc: BaseException, now: Optional[datetime] = None) -> None:
    global _last
    with _lock:
        _last = Outcome(False, type(exc).__name__, now or _now())


def last_outcome() -> Optional[Outcome]:
    return _last


def is_healthy(now: Optional[datetime] = None) -> bool:
    now = now or _now()
    last = _last
    if last is None:
        return now - _started <= STALE_AFTER
    return last.ok and now - last.at <= STALE_AFTER


def canary_due(now: Optional[datetime] = None) -> bool:
    now = now or _now()
    last = _last
    return last is None or not last.ok or now - last.at >= timedelta(seconds=INTERVAL_SECONDS)


def reset() -> None:
    global _last, _started
    with _lock:
        _last = None
        _started = _now()


def _add_cost(cents: float) -> None:
    from . import models
    from .database import SessionLocal
    from .routers.chat import get_today_date_str

    today = get_today_date_str()
    usage = models.DailyUsage
    with SessionLocal() as db:
        def bump() -> int:
            return db.query(usage).filter(usage.date == today).update(
                {usage.total_cost_cents: usage.total_cost_cents + cents},
                synchronize_session=False,
            )

        if not bump():
            try:
                db.add(usage(date=today, total_cost_cents=cents))
                db.commit()
                return
            except IntegrityError:  # a request created today's row first
                db.rollback()
                bump()
        db.commit()


def run_canary() -> None:
    """One tiny call to the configured model. Never raises."""
    from . import rag_engine
    from .routers.chat import cost_cents

    # A reasoning model can spend all 64 tokens thinking and return empty
    # content. That still counts as success: the call proved the key, the model
    # and the billing work, which is all this checks. Don't check the content.
    try:
        response = rag_engine.llm.invoke(CANARY_PROMPT, max_tokens=CANARY_MAX_TOKENS)
    except Exception as exc:
        record_failure(exc)
        logger.error("LLM canary failed: %s", type(exc).__name__)
        # An error the API returns still bills nothing, so no cost to add.
        return
    record_success()
    usage = response.usage_metadata if isinstance(getattr(response, "usage_metadata", None), dict) else {}
    try:
        _add_cost(cost_cents(usage.get("input_tokens") or CANARY_INPUT_TOKENS,
                             usage.get("output_tokens") or CANARY_MAX_TOKENS))
    except Exception:
        logger.exception("LLM canary: could not add its cost to today's budget")


async def canary_loop() -> None:
    await asyncio.sleep(FIRST_DELAY_SECONDS)
    while True:
        if canary_due():
            try:
                await asyncio.to_thread(run_canary)
            except Exception:
                logger.exception("LLM canary loop error")
        await asyncio.sleep(CHECK_SECONDS)
