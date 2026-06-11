import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from dotenv import load_dotenv

from .database import engine, Base
from .limiter import limiter
from .routers import auth, chat, sync

load_dotenv()

# Create DB Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Jomar Resume AI Chat")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Setup CORS
origins = [
    "http://localhost:5173", # Vite default
    "http://localhost:3000",
    # Add production frontend URL here later
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(sync.router, prefix="/api")

# Apply global rate limit to all endpoints
# Note: slowapi requires limits to be set per-endpoint. We will enforce it there if needed.

@app.get("/")
@limiter.limit("20/minute")
def root(request: Request):
    return {"message": "API is running. Go to /docs for Swagger UI."}
