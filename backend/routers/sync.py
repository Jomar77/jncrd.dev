import hmac
import hashlib
import time
import logging
from fastapi import APIRouter, Header, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from pydantic import ValidationError
from ..sync_embedder import ResumeSyncPayload, process_and_embed_resume
from ..config import settings

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/sync", tags=["sync"])

WEBHOOK_SECRET = settings.webhook_secret
# Tolerance in seconds (5 minutes)
WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS = settings.webhook_timestamp_tolerance_seconds

@router.post("/resume")
async def sync_resume(
    request: Request,
    x_webhook_signature: str = Header(None),
    x_webhook_timestamp: str = Header(None)
):
    """Receive resume data from auto-apply-jobs and embed it into pgvector.

    Requires an HMAC-SHA256 signature (`X-Webhook-Signature: sha256=<hex>`) over
    the raw request body, keyed with WEBHOOK_SECRET, plus a recent
    `X-Webhook-Timestamp` (within WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS) to guard
    against replay. Only payload version 1 is currently supported.
    """
    if not WEBHOOK_SECRET:
        raise HTTPException(status_code=500, detail="Webhook secret not configured on server.")

    if not x_webhook_signature or not x_webhook_timestamp:
        raise HTTPException(status_code=401, detail="Missing webhook headers.")

    # 1. Validate Timestamp (Anti-replay)
    try:
        timestamp_int = int(x_webhook_timestamp)
        current_time = int(time.time())
        if abs(current_time - timestamp_int) > WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS:
            raise HTTPException(status_code=401, detail="Webhook timestamp is too old (replay attack protection).")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid timestamp format.")

    # 2. Validate HMAC Signature
    body = await request.body()
    expected_mac = hmac.new(
        WEBHOOK_SECRET.encode("utf-8"),
        msg=body,
        digestmod=hashlib.sha256
    ).hexdigest()
    
    expected_sig = f"sha256={expected_mac}"
    
    if not hmac.compare_digest(expected_sig, x_webhook_signature):
        raise HTTPException(status_code=401, detail="Invalid webhook signature.")

    # 3. Parse and Validate Payload
    try:
        json_data = await request.json()
        payload = ResumeSyncPayload(**json_data)
    except ValidationError as e:
        raise HTTPException(status_code=400, detail=f"Invalid payload schema: {e}")
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON payload.")

    # 4. Check Version Compatibility
    if payload.version != 1:
        raise HTTPException(status_code=400, detail=f"Unsupported payload version: {payload.version}")

    # 5. Process and Embed
    try:
        await run_in_threadpool(process_and_embed_resume, payload)
    except Exception:
        rid = request.state.request_id
        logger.exception("Resume sync failed (request %s)", rid)
        raise HTTPException(status_code=500, detail=f"Failed to process and embed resume (ref {rid}).")

    return {"status": "success", "message": "Resume data synced and embedded."}
