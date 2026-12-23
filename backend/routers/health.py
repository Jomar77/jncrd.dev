"""Liveness and readiness.

live: the process is up. No I/O, so a slow database never restarts the container.
ready: the chatbot can answer. Database reachable, vector store connected,
resume chunks loaded and the model's last call (canary or real) succeeded
within 26 hours.
Failed checks are named; error text never leaves the process.
"""
import logging

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.orm import Session

from .. import llm_health, rag_engine
from ..database import get_db

logger = logging.getLogger(__name__)
router = APIRouter()


def resume_chunk_count() -> int:
    from ..vector_sync import existing_ids

    return len(existing_ids(rag_engine.get_vectorstore()))


@router.get("")
@router.get("/")
@router.get("/health")
@router.get("/health/live")
def live():
    return {"status": "ok", "message": "API is running."}


@router.get("/health/ready")
def ready(db: Session = Depends(get_db)):
    failed = []
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        logger.exception("Readiness: database check failed")
        failed.append("database")
    try:
        rag_engine.get_vectorstore()
    except Exception:
        logger.exception("Readiness: vector store not connected")
        failed.append("vector_store")
    else:
        try:
            if resume_chunk_count() < 1:
                failed.append("resume_data")
        except Exception:
            logger.exception("Readiness: resume store check failed")
            failed.append("resume_data")
    if not llm_health.is_healthy():
        failed.append("llm")

    if failed:
        return JSONResponse(status_code=503, content={"status": "unavailable", "failed": failed})
    return {"status": "ready", "failed": []}
