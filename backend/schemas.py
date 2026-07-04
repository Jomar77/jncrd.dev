from pydantic import BaseModel, EmailStr, Field

class OTPRequestBase(BaseModel):
    email: EmailStr

class OTPVerify(BaseModel):
    email: EmailStr
    otp_code: str

class Token(BaseModel):
    access_token: str
    token_type: str
    questions_remaining: int = 3

class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=300)
