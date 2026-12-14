from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from datetime import datetime, timezone
import os
import logging
import tiktoken

from .. import models, schemas
from ..database import get_db
from ..rag_engine import get_answer
from ..limiter import limiter
from ..auth_utils import verify_token

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/chat", tags=["chat"])

def estimate_cost_cents(question: str, answer: str) -> float:
    """Estimate OpenAI API cost in cents using tiktoken.
    
    Models used:
    - text-embedding-3-small: $0.00002/1K tokens (embedding the question)
    - gpt-3.5-turbo: $0.0005/1K input, $0.0015/1K output tokens
    
    Note: This estimates the question as both the embedding input and
    a portion of the LLM input. The retrieved context adds ~500 tokens
    overhead which we account for with a fixed buffer.
    """
    try:
        enc = tiktoken.encoding_for_model("gpt-3.5-turbo")
        input_tokens = len(enc.encode(question)) + 500  # +500 for retrieved context + system prompt
        output_tokens = len(enc.encode(answer))
        embedding_tokens = len(enc.encode(question))

        embedding_cost = (embedding_tokens / 1000) * 0.002   # text-embedding-3-small
        llm_input_cost = (input_tokens / 1000) * 0.05         # gpt-3.5-turbo input
        llm_output_cost = (output_tokens / 1000) * 0.15       # gpt-3.5-turbo output
        return round(embedding_cost + llm_input_cost + llm_output_cost, 4)
    except Exception:
        return 0.2  # safe fallback if tiktoken fails

# Max OpenAI cost per day in cents
MAX_DAILY_CENTS = 50.0
# Max questions per verified visitor
MAX_VISITOR_QUESTIONS = 3

def get_today_date_str():
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")

@router.post("/ask")
@limiter.limit("5/minute")
async def ask_question(
    req: schemas.ChatRequest, 
    request: Request, 
    email: str = Depends(verify_token),
    db: Session = Depends(get_db)
):
    """Answer a resume question using the RAG engine.

    Requires a valid JWT from /auth/verify-otp. Each visitor is capped at 3
    questions total, and a global daily OpenAI cost budget ($0.50, tracked via
    estimate_cost_cents) applies across all visitors combined. Rate limited to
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
        daily_usage = models.DailyUsage(date=today_str, total_cost_cents=0.0)
        db.add(daily_usage)
        db.commit()

    if daily_usage.total_cost_cents >= MAX_DAILY_CENTS:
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
        daily_usage.total_cost_cents += estimate_cost_cents(req.question, result.answer)
        db.commit()

    return {
        "answer": result.answer,
        "refused": result.refused,
        "questions_remaining": MAX_VISITOR_QUESTIONS - visitor.questions_asked
    }
