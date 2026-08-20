"""
RecoverAI - Payment Link Entity Model
"""

from datetime import datetime, timezone
import uuid
from sqlalchemy import Column, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class PaymentLink(Base):
    __tablename__ = "payment_links"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    link_id = Column(String(100), unique=True, index=True, nullable=False)  # e.g., "plink_Rz87234"
    case_id = Column(String(36), ForeignKey("recovery_cases.id"), nullable=True, index=True)
    customer_id = Column(String(36), ForeignKey("customers.id"), nullable=False, index=True)
    
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="INR")
    description = Column(String(255), nullable=True)
    short_url = Column(String(500), nullable=False)
    status = Column(String(50), default="created", index=True)  # created, paid, expired, cancelled
    
    expire_by = Column(DateTime, nullable=True)
    paid_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    recovery_case = relationship("RecoveryCase", back_populates="payment_links")
