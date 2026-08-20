"""
RecoverAI - Webhook Event Model
Maintains signed webhook idempotency log and audit trail.
"""

from datetime import datetime, timezone
import uuid
from sqlalchemy import Column, String, Boolean, DateTime, Text, JSON
from app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class WebhookEvent(Base):
    __tablename__ = "webhook_events"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    event_id = Column(String(100), unique=True, index=True, nullable=False)  # Razorpay event ID, e.g. "evt_01J..."
    event_type = Column(String(100), index=True, nullable=False)  # payment.failed, payment.captured, payment_link.paid, etc.
    payload = Column(JSON, nullable=False)
    
    signature_verified = Column(Boolean, default=True)
    processed = Column(Boolean, default=False, index=True)
    status = Column(String(50), default="PROCESSED")  # RECEIVED, PROCESSED, FAILED, DUPLICATE_IGNORED
    error = Column(Text, nullable=True)

    received_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    processed_at = Column(DateTime, nullable=True)
