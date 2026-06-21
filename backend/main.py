import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.concurrency import run_in_threadpool
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from alembic.config import Config
from alembic import command

from .database import engine, Base
from .limiter import limiter
from .routers import auth, chat, sync

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Run database migrations (Alembic) on startup in a threadpool to prevent blocking the event loop
    try:
        backend_dir = os.path.dirname(os.path.abspath(__file__))
        ini_path = os.path.join(backend_dir, "alembic.ini")
        alembic_cfg = Config(ini_path)
        alembic_cfg.set_main_option("script_location", os.path.join(backend_dir, "alembic"))
        
        # Run upgrade synchronously in threadpool
        await run_in_threadpool(command.upgrade, alembic_cfg, "head")
        print("Database migrations applied successfully via lifespan startup.")
    except Exception as e:
        print(f"Database migration failed via lifespan: {e}. Falling back to create_all.")
        await run_in_threadpool(Base.metadata.create_all, bind=engine)
    yield

app = FastAPI(title="Jomar Resume AI Chat", lifespan=lifespan)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Setup CORS
origins = [
    "http://localhost:5173", # Vite default
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "jncrd.dev"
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
