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
from .database import Base, SessionLocal
from .limiter import limiter
from .routers import auth, chat, health, sync
from . import llm_health, models

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
logger = logging.getLogger(__name__)
IS_PRODUCTION = settings.environment == "production"

def _delete_expired_otps():
    with SessionLocal() as db:
        cutoff = datetime.now(timezone.utc) - timedelta(minutes=10)  # codes expire after 10 minutes
        db.query(models.OTPRequest).filter(models.OTPRequest.created_at < cutoff).delete()
        db.commit()

def _purge_visitors():
    """#20: keep visitor emails only while the 3-question quota needs them."""
    now = datetime.now(timezone.utc)
    with SessionLocal() as db:
        old = models.Visitor.created_at < now - timedelta(days=settings.visitor_retention_days)
        # Since #8 rows are created verified, so this only catches rows from before it.
        stale_unverified = models.Visitor.is_verified.isnot(True) & (models.Visitor.created_at < now - timedelta(hours=24))
        db.query(models.Visitor).filter(old | stale_unverified).delete(synchronize_session=False)
        db.commit()

async def cleanup_expired_otps():
    while True:
        try:
            await run_in_threadpool(_delete_expired_otps)
            await run_in_threadpool(_purge_visitors)
        except Exception as e:
            logger.exception("Error cleaning up OTPs and old visitors")
        await asyncio.sleep(600)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Run database migrations (Alembic) on startup in a threadpool to prevent blocking the event loop.
    # A failed migration stops startup: create_all can't alter existing tables, so falling back to it
    # would run the app on a half-migrated schema with nothing reported.
    backend_dir = os.path.dirname(os.path.abspath(__file__))
    alembic_cfg = Config(os.path.join(backend_dir, "alembic.ini"))
    alembic_cfg.set_main_option("script_location", os.path.join(backend_dir, "alembic"))
    try:
        await run_in_threadpool(command.upgrade, alembic_cfg, "head")
    except Exception:
        logger.exception("Database migration failed; refusing to start.")
        raise
    logger.info("Database migrations applied successfully via lifespan startup.")

    cleanup_task = asyncio.create_task(cleanup_expired_otps())
    canary_task = asyncio.create_task(llm_health.canary_loop())
    yield
    cleanup_task.cancel()
    canary_task.cancel()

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
app.include_router(health.router, prefix="/api")

# Apply global rate limit to all endpoints
# Note: slowapi requires limits to be set per-endpoint. We will enforce it there if needed.

@app.get("/")
def root(request: Request):
    """Root landing endpoint."""
    return {"message": "API is running."}
