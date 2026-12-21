from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float
from sqlalchemy.sql import func
from .database import Base

class Visitor(Base):
    __tablename__ = "chatbot_visitors"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    is_verified = Column(Boolean, default=False)
    questions_asked = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class OTPRequest(Base):
    __tablename__ = "chatbot_otps"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, index=True)
    code_hash = Column(String)  # HMAC-SHA256 of email and code (#8); the code itself is never stored
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    is_used = Column(Boolean, default=False)
    failed_attempts = Column(Integer, default=0, nullable=False)

class DailyUsage(Base):
    __tablename__ = "chatbot_daily_usage"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(String, unique=True, index=True) # Format: YYYY-MM-DD
    total_cost_cents = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
