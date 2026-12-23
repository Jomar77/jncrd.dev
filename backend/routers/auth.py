import hashlib
import hmac
import logging
import secrets
import threading
import time
from collections import deque

import resend
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from .. import models, schemas
from ..database import get_db
from ..limiter import limiter
from ..auth_utils import create_access_token, verify_token
from ..config import settings

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["auth"])

resend.api_key = settings.resend_api_key

OTP_TTL_SECONDS = 600


def code_hash(email: str, code: str) -> str:
    """HMAC-SHA256 of email and code, keyed with the JWT secret. The plain code is never stored (#8)."""
    message = f"{email.strip().lower()}:{code}".encode()
    return hmac.new(settings.jwt_secret_key.encode(), message, hashlib.sha256).hexdigest()


class SendCaps:
    """In-memory OTP email caps (#8): per address per hour, and in total per UTC day.

    The API runs as one uvicorn process, so a process-wide counter is enough; a
    restart clears it. Addresses are kept only as hashes.
    """

    def __init__(self):
        self._lock = threading.Lock()
        self.reset()

    def reset(self) -> None:
        self._recent: dict[str, deque] = {}
        self._day = ""
        self._day_count = 0
        self._day_warned = False

    def allow(self, email: str) -> bool:
        key = hashlib.sha256(email.strip().lower().encode()).hexdigest()
        now = time.time()
        today = time.strftime("%Y-%m-%d", time.gmtime(now))
        with self._lock:
            if today != self._day:
                self._day, self._day_count, self._day_warned = today, 0, False
                # Forget addresses with no send in the last hour, so memory doesn't grow.
                for k in [k for k, q in self._recent.items() if not q or now - q[-1] > 3600]:
                    del self._recent[k]
            if self._day_count >= settings.otp_daily_send_cap:
                if not self._day_warned:
                    self._day_warned = True
                    logger.warning("OTP daily send cap reached; no more codes go out today")
                return False
            sent = self._recent.get(key, deque())
            while sent and now - sent[0] > 3600:
                sent.popleft()
            if len(sent) >= settings.otp_sends_per_address_per_hour:
                return False
            sent.append(now)
            self._recent[key] = sent
            self._day_count += 1
            return True


send_caps = SendCaps()
OTP_SENT = {"message": "OTP sent to email"}

@router.post("/request-otp")
@limiter.limit("5/minute")
def request_otp(req: schemas.OTPRequestBase, request: Request, db: Session = Depends(get_db)):
    """Generate a 6-digit OTP for the given email and send it via Resend.

    Stores only a hash of the code. No visitor row is created here; that waits
    for a successful verify-otp. At most 3 sends per address per hour and
    otp_daily_send_cap in total per day; a capped request gets the same answer
    as a sent one, so the cap can't be used to probe addresses. If no
    RESEND_API_KEY is configured, the OTP is logged instead of emailed (not in
    production). Rate limited to 5 requests/minute per client.
    """
    if not send_caps.allow(req.email):
        logger.info("OTP send capped")
        return OTP_SENT

    otp_code = str(secrets.randbelow(900000) + 100000)
    db.add(models.OTPRequest(email=req.email, code_hash=code_hash(req.email, otp_code)))
    db.commit()

    # Send email (if API key is set)
    if resend.api_key:
        try:
            resend.Emails.send({
                "from": "jncrd.dev <noreply@otp.jncrd.dev>",
                "to": [req.email],
                "subject": "Your Login Code",
                "html": f"<strong>Your one-time password is: {otp_code}</strong>"
            })
        except Exception:
            logger.exception("Failed to send OTP email")
    else:
        # Never log a live code in production; locally it stands in for the email.
        if settings.environment == "production":
            logger.error("RESEND_API_KEY is not set; OTP email not sent")
        else:
            logger.warning("DEV MODE: OTP for %s is %s", req.email, otp_code)

    return OTP_SENT


@router.post("/verify-otp", response_model=schemas.Token)
@limiter.limit("10/minute;5/day")
def verify_otp(req: schemas.OTPVerify, request: Request, db: Session = Depends(get_db)):
    """Verify a previously requested OTP and issue a JWT access token.

    The OTP expires 10 minutes after creation. After 5 failed attempts on the
    same OTP, it's locked and the visitor must request a new one. Rate limited
    to 10 requests/minute and 5 verifications/day per client — the daily cap
    stops one IP from minting unlimited verified visitors (each verified
    visitor is granted 3 chatbot questions).
    """
    # Find latest OTP for this email
    otp_record = db.query(models.OTPRequest).filter(
        models.OTPRequest.email == req.email,
        models.OTPRequest.is_used == False
    ).order_by(models.OTPRequest.created_at.desc()).first()

    if not otp_record:
        raise HTTPException(status_code=400, detail="No active OTP found")

    # Check expiration (e.g., 10 mins)
    otp_created = otp_record.created_at
    if otp_created.tzinfo is None:
        otp_created = otp_created.replace(tzinfo=timezone.utc)
    now_utc = datetime.now(timezone.utc)
    if (now_utc - otp_created).total_seconds() > OTP_TTL_SECONDS:
        raise HTTPException(status_code=400, detail="OTP expired")

    # Check for brute-force lockout
    if otp_record.failed_attempts >= 5:
        otp_record.is_used = True
        db.commit()
        raise HTTPException(status_code=400, detail="Too many failed attempts. Please request a new OTP.")

    if not hmac.compare_digest(otp_record.code_hash or "", code_hash(req.email, req.otp_code)):
        otp_record.failed_attempts += 1
        db.commit()
        if otp_record.failed_attempts >= 5:
            otp_record.is_used = True
            db.commit()
            raise HTTPException(status_code=400, detail="Too many failed attempts. Please request a new OTP.")
        raise HTTPException(status_code=400, detail="Invalid OTP")

    # Mark as used
    otp_record.is_used = True
    
    # The visitor row is created here, on the first successful verification (#8).
    visitor = db.query(models.Visitor).filter(models.Visitor.email == req.email).first()
    if not visitor:
        visitor = models.Visitor(email=req.email, questions_asked=0)
        db.add(visitor)
    visitor.is_verified = True

    try:
        db.commit()
    except IntegrityError:
        # A parallel verify for the same address inserted the visitor first.
        db.rollback()  # also drops is_used, so mark the code used again
        otp_record.is_used = True
        visitor = db.query(models.Visitor).filter(models.Visitor.email == req.email).one()
        visitor.is_verified = True
        db.commit()

    # Issue JWT Token
    access_token = create_access_token(data={"sub": visitor.email})
    
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "questions_remaining": max(0, 3 - visitor.questions_asked)
    }

@router.delete("/me")
@limiter.limit("2/minute")
def delete_my_data(request: Request, db: Session = Depends(get_db), email: str = Depends(verify_token)):
    """Deletes all data associated with the authenticated user."""
    # Delete from OTPs
    db.query(models.OTPRequest).filter(models.OTPRequest.email == email).delete()
    
    # Delete from Visitors
    db.query(models.Visitor).filter(models.Visitor.email == email).delete()
    
    # Vector data (resumes) is not associated with visitors, so we don't delete from pgvector
    
    db.commit()
    return {"message": "All personal data erased successfully."}
