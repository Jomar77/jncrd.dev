from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from datetime import datetime, timezone
import os

from .. import models, schemas
from ..database import get_db
from ..rag_engine import get_answer
from ..limiter import limiter
from ..auth_utils import verify_token

router = APIRouter(prefix="/chat", tags=["chat"])

# Max OpenAI cost per day in cents
MAX_DAILY_CENTS = 50.0
# Max questions per verified visitor
MAX_VISITOR_QUESTIONS = 3

def get_today_date_str():
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")

@router.post("/ask")
@limiter.limit("10/minute")
async def ask_question(
    req: schemas.ChatRequest, 
    request: Request, 
    email: str = Depends(verify_token),
    db: Session = Depends(get_db)
):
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

    # 3. Get Answer from RAG
    try:
        answer = get_answer(req.question)
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"AI Error: {str(e)}")

    # 4. Estimate cost (Roughly 0.2 cents per query for testing)
    estimated_cost = 0.2

    # 5. Update limits
    visitor.questions_asked += 1
    daily_usage.total_cost_cents += estimated_cost
    
    db.commit()

    return {
        "answer": answer,
        "questions_remaining": MAX_VISITOR_QUESTIONS - visitor.questions_asked
    }
