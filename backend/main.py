import os
import uuid
import asyncio
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.concurrency import run_in_threadpool
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from alembic.config import Config
from alembic import command
from datetime import datetime, timedelta, timezone

from .config import settings
from .database import engine, Base, SessionLocal
from .limiter import limiter
from .routers import auth, chat, sync
from . import models

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logger = logging.getLogger(__name__)
IS_PRODUCTION = settings.environment == "production"

def _delete_expired_otps():
    with SessionLocal() as db:
        cutoff = datetime.now(timezone.utc) - timedelta(minutes=15)
        db.query(models.OTPRequest).filter(models.OTPRequest.created_at < cutoff).delete()
        db.commit()

async def cleanup_expired_otps():
    while True:
        try:
            await run_in_threadpool(_delete_expired_otps)
        except Exception as e:
            logger.exception("Error cleaning up OTPs")
        await asyncio.sleep(600)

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
        logger.info("Database migrations applied successfully via lifespan startup.")
    except Exception:
        logger.exception("Database migration failed via lifespan. Falling back to create_all.")
        await run_in_threadpool(Base.metadata.create_all, bind=engine)
        
    cleanup_task = asyncio.create_task(cleanup_expired_otps())
    yield
    cleanup_task.cancel()

app = FastAPI(
    title="Jomar Resume AI Chat",
    lifespan=lifespan,
    docs_url=None if IS_PRODUCTION else "/docs",
    redoc_url=None if IS_PRODUCTION else "/redoc",
    openapi_url=None if IS_PRODUCTION else "/openapi.json",
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Setup CORS
origins = ["https://jncrd.dev", "https://www.jncrd.dev"]
if not IS_PRODUCTION:
    origins += [
        "http://localhost:5173", # Vite default
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def add_request_id(request: Request, call_next):
    """Tag each request with an id that error responses and logs share."""
    request.state.request_id = uuid.uuid4().hex[:12]
    response = await call_next(request)
    response.headers["X-Request-ID"] = request.state.request_id
    return response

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
    """Liveness check used by Railway's healthcheck and uptime monitoring."""
    return {"status": "ok", "message": "API is running."}

@app.get("/")
@limiter.limit("20/minute")
def root(request: Request):
    """Root landing endpoint."""
    return {"message": "API is running."}
