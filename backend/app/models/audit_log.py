"""
RecoverAI - Security & Operational Audit Log Model
"""

from datetime import datetime, timezone
import uuid
from sqlalchemy import Column, String, DateTime, JSON
from app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    actor = Column(String(255), nullable=False)  # User email or "SYSTEM_AGENT"
    action = Column(String(100), index=True, nullable=False)  # PAYMENT_LINK_CREATED, CASE_APPROVED, WEBHOOK_PROCESSED, etc.
    entity_type = Column(String(100), nullable=False)  # RecoveryCase, PaymentLink, WebhookEvent, Settings
    entity_id = Column(String(100), nullable=True)
    old_value = Column(JSON, nullable=True)
    new_value = Column(JSON, nullable=True)
    metadata_json = Column(JSON, nullable=True)
