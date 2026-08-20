"""
RecoverAI - Customer Entity Model
"""

from datetime import datetime, timezone
import uuid
from sqlalchemy import Column, String, Float, Integer, DateTime
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class Customer(Base):
    __tablename__ = "customers"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    customer_id = Column(String(50), unique=True, index=True, nullable=False)  # e.g., "cust_1001"
    name = Column(String(255), nullable=False)
    email = Column(String(255), index=True, nullable=False)
    phone = Column(String(50), nullable=True)
    segment = Column(String(50), default="retail")  # enterprise, mid_market, smb, retail
    
    # Financial & Risk Intelligence
    clv = Column(Float, default=0.0)
    total_payments = Column(Integer, default=0)
    successful_payments = Column(Integer, default=0)
    failed_payments = Column(Integer, default=0)
    recovered_payments = Column(Integer, default=0)
    previous_recovery_rate = Column(Float, default=0.75)
    average_payment_delay_days = Column(Float, default=2.0)
    average_transaction_amount = Column(Float, default=5000.0)
    risk_score = Column(Float, default=25.0)  # 0 to 100
    risk_category = Column(String(20), default="LOW")  # LOW, MEDIUM, HIGH, CRITICAL

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    orders = relationship("Order", back_populates="customer", cascade="all, delete-orphan")
    payments = relationship("Payment", back_populates="customer", cascade="all, delete-orphan")
    recovery_cases = relationship("RecoveryCase", back_populates="customer", cascade="all, delete-orphan")
