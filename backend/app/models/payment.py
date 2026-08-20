"""
RecoverAI - Payment & Transaction Entity Model
"""

from datetime import datetime, timezone
import uuid
from sqlalchemy import Column, String, Float, Integer, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class Payment(Base):
    __tablename__ = "payments"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    payment_id = Column(String(100), unique=True, index=True, nullable=False)  # e.g., "pay_Rz9817234"
    order_id = Column(String(36), ForeignKey("orders.id"), nullable=True, index=True)
    customer_id = Column(String(36), ForeignKey("customers.id"), nullable=False, index=True)
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="INR")
    status = Column(String(50), index=True, nullable=False)  # SUCCESS, FAILED, PENDING, AUTHORIZED, REFUNDED, PARTIALLY_PAID
    method = Column(String(50), default="upi")  # upi, card, netbanking, emi, wallet
    
    # Error & Failure Diagnostics
    error_code = Column(String(100), nullable=True)  # BAD_REQUEST_ERROR, GATEWAY_ERROR, etc.
    failure_reason = Column(String(255), nullable=True)  # Insufficient Funds, Bank Declined, Technical Failure, Timeout, Authentication Failure
    retry_count = Column(Integer, default=0)
    bank = Column(String(100), nullable=True)
    wallet = Column(String(100), nullable=True)
    vpa = Column(String(100), nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    customer = relationship("Customer", back_populates="payments")
    order = relationship("Order", back_populates="payments")
    recovery_case = relationship("RecoveryCase", back_populates="payment", uselist=False, cascade="all, delete-orphan")
