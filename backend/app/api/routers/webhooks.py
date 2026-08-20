"""
RecoverAI - Signed Razorpay Webhook Router & Inspector
"""

from typing import Optional
import json
from fastapi import APIRouter, Depends, Request, Header, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.core.database import get_db
from app.models.webhook_event import WebhookEvent
from app.schemas.webhook import WebhookResponse, WebhookLogItem
from app.webhooks.handler import WebhookHandler

router = APIRouter(prefix="/webhooks", tags=["Webhooks"])

@router.post("/razorpay", response_model=WebhookResponse)
async def receive_razorpay_webhook(
    request: Request,
    x_razorpay_signature: Optional[str] = Header(None),
    db: Session = Depends(get_db)
):
    """
    Main ingestion endpoint for Razorpay Webhooks.
    Validates HMAC signature, enforces idempotency, updates recovery cases, and dispatches actions.
    """
    raw_body = (await request.body()).decode("utf-8")
    
    try:
        payload_dict = json.loads(raw_body)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON payload")

    signature = x_razorpay_signature or "demo_signature"

    success, msg, details = WebhookHandler.process_webhook(
        db=db,
        raw_body=raw_body,
        signature=signature,
        payload_dict=payload_dict
    )

    if not success and "Signature" in msg:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Razorpay Webhook HMAC Signature"
        )

    return WebhookResponse(
        status="SUCCESS" if success else "FAILED",
        message=msg,
        event_id=details.get("event_id"),
        action_taken=details.get("action")
    )

@router.get("/logs")
def list_webhook_logs(
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Lists history of received webhook payloads, signatures, and idempotency states."""
    total = db.query(WebhookEvent).count()
    events = db.query(WebhookEvent).order_by(desc(WebhookEvent.received_at)).offset((page - 1) * page_size).limit(page_size).all()

    items = []
    for e in events:
        items.append({
            "id": e.id,
            "event_id": e.event_id,
            "event_type": e.event_type,
            "signature_verified": e.signature_verified,
            "processed": e.processed,
            "status": e.status,
            "error": e.error,
            "received_at": e.received_at,
            "processed_at": e.processed_at,
            "payload": e.payload
        })

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "webhooks": items
    }

@router.post("/replay/{event_id_or_code}")
def replay_webhook_event(event_id_or_code: str, db: Session = Depends(get_db)):
    """Allows developers to replay and re-dispatch an existing webhook."""
    event = db.query(WebhookEvent).filter(
        (WebhookEvent.id == event_id_or_code) | (WebhookEvent.event_id == event_id_or_code)
    ).first()
    if not event:
        raise HTTPException(status_code=404, detail="Webhook event not found")

    success, msg, details = WebhookHandler.process_webhook(
        db=db,
        raw_body=json.dumps(event.payload),
        signature="demo_signature",
        payload_dict=event.payload
    )

    return {
        "replayed": True,
        "status": "SUCCESS" if success else "FAILED",
        "message": msg,
        "details": details
    }
