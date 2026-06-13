from pydantic import BaseModel, EmailStr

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
    question: str
