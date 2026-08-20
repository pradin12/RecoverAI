"""
RecoverAI - Recovery Case Entity Model
"""

from datetime import datetime, timezone
import uuid
from sqlalchemy import Column, String, Float, Integer, ForeignKey, DateTime, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class RecoveryCase(Base):
    __tablename__ = "recovery_cases"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    case_id = Column(String(50), unique=True, index=True, nullable=False)  # e.g., "REC-1045"
    payment_id = Column(String(36), ForeignKey("payments.id"), nullable=False, unique=True, index=True)
    customer_id = Column(String(36), ForeignKey("customers.id"), nullable=False, index=True)
    
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="INR")
    days_overdue = Column(Integer, default=1)
    
    # State Lifecycle: DETECTED -> ANALYZING -> PENDING_APPROVAL -> ACTION_TAKEN -> RECOVERED / FAILED / ESCALATED
    status = Column(String(50), default="DETECTED", index=True, nullable=False)
    
    # AI & ML Predictions
    recovery_probability = Column(Float, default=0.5)  # 0.0 to 1.0
    risk_score = Column(Float, default=50.0)  # 0 to 100
    expected_recovery_amount = Column(Float, default=0.0)
    recommended_priority = Column(String(20), default="MEDIUM")  # HIGH, MEDIUM, LOW
    recommended_action = Column(String(50), default="CREATE_PAYMENT_LINK")  # RETRY_PAYMENT, CREATE_PAYMENT_LINK, SEND_REMINDER, SCHEDULE_FOLLOWUP, ESCALATE_TO_HUMAN, NO_ACTION
    
    # Explainable AI Metadata
    ai_reasoning = Column(Text, nullable=True)
    ai_explanation = Column(JSON, nullable=True)  # Key driver factors breakdown
    
    # Human In The Loop Governance
    requires_human_approval = Column(String(10), default="NO")  # YES, NO
    approval_status = Column(String(50), default="NONE")  # NONE, PENDING, APPROVED, REJECTED, MODIFIED
    approver_email = Column(String(255), nullable=True)
    approval_notes = Column(String(500), nullable=True)

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    payment = relationship("Payment", back_populates="recovery_case")
    customer = relationship("Customer", back_populates="recovery_cases")
    payment_links = relationship("PaymentLink", back_populates="recovery_case", cascade="all, delete-orphan")
    agent_actions = relationship("AgentAction", back_populates="recovery_case", cascade="all, delete-orphan")
