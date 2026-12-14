import logging
import secrets
import resend
from fastapi import APIRouter, Depends, HTTPException, Request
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

@router.post("/request-otp")
@limiter.limit("5/minute")
async def request_otp(req: schemas.OTPRequestBase, request: Request, db: Session = Depends(get_db)):
    """Generate a 6-digit OTP for the given email and send it via Resend.

    Creates a Visitor record if one doesn't already exist. If no RESEND_API_KEY
    is configured, the OTP is printed to the server console instead of emailed.
    Rate limited to 5 requests/minute per client.
    """
    # Generate 6-digit OTP
    otp_code = str(secrets.randbelow(900000) + 100000)
    
    # Save to db
    db_otp = models.OTPRequest(email=req.email, otp_code=otp_code)
    db.add(db_otp)
    
    # Ensure visitor exists
    visitor = db.query(models.Visitor).filter(models.Visitor.email == req.email).first()
    if not visitor:
        visitor = models.Visitor(email=req.email)
        db.add(visitor)
        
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

    return {"message": "OTP sent to email"}


@router.post("/verify-otp", response_model=schemas.Token)
@limiter.limit("10/minute;5/day")
async def verify_otp(req: schemas.OTPVerify, request: Request, db: Session = Depends(get_db)):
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
    if (now_utc - otp_created).total_seconds() > 600:
        raise HTTPException(status_code=400, detail="OTP expired")

    # Check for brute-force lockout
    if otp_record.failed_attempts >= 5:
        otp_record.is_used = True
        db.commit()
        raise HTTPException(status_code=400, detail="Too many failed attempts. Please request a new OTP.")

    if otp_record.otp_code != req.otp_code:
        otp_record.failed_attempts += 1
        db.commit()
        if otp_record.failed_attempts >= 5:
            otp_record.is_used = True
            db.commit()
            raise HTTPException(status_code=400, detail="Too many failed attempts. Please request a new OTP.")
        raise HTTPException(status_code=400, detail="Invalid OTP")

    # Mark as used
    otp_record.is_used = True
    
    # Verify Visitor
    visitor = db.query(models.Visitor).filter(models.Visitor.email == req.email).first()
    if not visitor:
        raise HTTPException(status_code=400, detail="Visitor record not found. Please request a new OTP.")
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
async def delete_my_data(request: Request, db: Session = Depends(get_db), email: str = Depends(verify_token)):
    """Deletes all data associated with the authenticated user."""
    # Delete from OTPs
    db.query(models.OTPRequest).filter(models.OTPRequest.email == email).delete()
    
    # Delete from Visitors
    db.query(models.Visitor).filter(models.Visitor.email == email).delete()
    
    # Vector data (resumes) is not associated with visitors, so we don't delete from pgvector
    
    db.commit()
    return {"message": "All personal data erased successfully."}
