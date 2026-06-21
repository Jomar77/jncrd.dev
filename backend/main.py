import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded


from .database import engine, Base
from .limiter import limiter
from .routers import auth, chat, sync


app = FastAPI(title="Jomar Resume AI Chat")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Create database tables
Base.metadata.create_all(bind=engine)

# Ensure failed_attempts column exists on chatbot_otps
from sqlalchemy import text
with engine.connect() as conn:
    try:
        conn.execute(text("ALTER TABLE chatbot_otps ADD COLUMN failed_attempts INTEGER DEFAULT 0 NOT NULL;"))
        conn.commit()
    except Exception as e:
        # Ignore if column already exists or ALTER table fails
        pass

# Setup CORS
origins = [
    "http://localhost:5173", # Vite default
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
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

@app.get("/api")
@app.get("/api/")
@app.get("/api/health")
@limiter.limit("20/minute")
def health_check(request: Request):
    return {"status": "ok", "message": "API is running."}

@app.get("/")
@limiter.limit("20/minute")
def root(request: Request):
    return {"message": "API is running. Go to /docs for Swagger UI."}
