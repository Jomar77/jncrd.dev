from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from datetime import datetime, timezone
import logging
from sqlalchemy.exc import IntegrityError

from .. import models, schemas
from ..database import get_db
from ..rag_engine import get_answer
from ..limiter import limiter
from ..auth_utils import verify_token
from ..config import settings

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/chat", tags=["chat"])

# Assumed usage when the API reports none, so a call is never free.
FALLBACK_INPUT_TOKENS = 2000


def cost_cents(input_tokens: int, output_tokens: int) -> float:
    """Cost of one completion in US cents at the configured prices.

    The question's embedding (text-embedding-3-small) is left out: about a
    millionth of a cent per question.
    """
    if not input_tokens and not output_tokens:
        input_tokens, output_tokens = FALLBACK_INPUT_TOKENS, settings.llm_max_tokens
    usd = (input_tokens * settings.llm_input_usd_per_mtok
           + output_tokens * settings.llm_output_usd_per_mtok) / 1_000_000
    return usd * 100


# Max questions per verified visitor
MAX_VISITOR_QUESTIONS = 3

def get_today_date_str():
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")

@router.post("/ask")
@limiter.limit("5/minute")
def ask_question(
    req: schemas.ChatRequest, 
    request: Request, 
    email: str = Depends(verify_token),
    db: Session = Depends(get_db)
):
    """Answer a resume question using the RAG engine.

    Requires a valid JWT from /auth/verify-otp. Each visitor is capped at 3
    questions total, and a global daily OpenAI cost budget (settings.max_daily_cents,
    priced from the token usage OpenAI reports) applies across all visitors combined. Rate limited to
    5 requests/minute per client.
    """
    # 1. Verify Visitor
    visitor = db.query(models.Visitor).filter(models.Visitor.email == email).first()
    if not visitor or not visitor.is_verified:
        raise HTTPException(status_code=401, detail="Visitor not verified. Please complete OTP.")

    if visitor.questions_asked >= MAX_VISITOR_QUESTIONS:
        raise HTTPException(status_code=403, detail="You have reached your 3-question limit. Thank you!")

    # 2. Check Daily Budget
    today_str = get_today_date_str()
    daily_usage = db.query(models.DailyUsage).filter(models.DailyUsage.date == today_str).first()
    if not daily_usage:
        try:
            db.add(models.DailyUsage(date=today_str, total_cost_cents=0.0))
            db.commit()
        except IntegrityError:  # another request created today's row first
            db.rollback()
        daily_usage = db.query(models.DailyUsage).filter(models.DailyUsage.date == today_str).one()

    if daily_usage.total_cost_cents >= settings.max_daily_cents:
        raise HTTPException(status_code=503, detail="The AI is taking a rest today (daily budget reached). Try again tomorrow!")

    # 3. Get Answer from RAG (guardrails may refuse off-topic questions)
    try:
        result = get_answer(req.question)
    except Exception:
        rid = request.state.request_id
        logger.exception("Chat answer failed (request %s)", rid)
        raise HTTPException(status_code=500, detail=f"Something went wrong answering that. Please try again later (ref {rid}).")

    # 4. Update limits. Refusals that never reached OpenAI are free; any path
    # that made an LLM call consumes a question and counts toward the daily
    # budget, so refusal-spamming cannot drain the budget for other visitors.
    if result.llm_called:
        visitor.questions_asked += 1
        # One UPDATE ... SET x = x + cost, so concurrent requests can't lose an add.
        db.query(models.DailyUsage).filter(models.DailyUsage.date == today_str).update(
            {models.DailyUsage.total_cost_cents: models.DailyUsage.total_cost_cents
             + cost_cents(result.input_tokens, result.output_tokens)},
            synchronize_session=False,
        )
        db.commit()

    return {
        "answer": result.answer,
        "refused": result.refused,
        "questions_remaining": MAX_VISITOR_QUESTIONS - visitor.questions_asked
    }
