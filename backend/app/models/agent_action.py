"""
RecoverAI - Agent Action & Execution Log Model
"""

from datetime import datetime, timezone
import uuid
from sqlalchemy import Column, String, Float, Boolean, ForeignKey, DateTime, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class AgentAction(Base):
    __tablename__ = "agent_actions"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    case_id = Column(String(36), ForeignKey("recovery_cases.id"), nullable=False, index=True)
    
    # Decision Metadata
    action_type = Column(String(50), nullable=False)  # RETRY_PAYMENT, CREATE_PAYMENT_LINK, SEND_REMINDER, SCHEDULE_FOLLOWUP, ESCALATE_TO_HUMAN, NO_ACTION
    confidence = Column(Float, default=0.90)
    reason = Column(Text, nullable=False)
    priority = Column(String(20), default="HIGH")
    
    # Tool Execution Details
    tool_name = Column(String(100), nullable=True)
    tool_input = Column(JSON, nullable=True)
    tool_output = Column(JSON, nullable=True)
    execution_status = Column(String(50), default="EXECUTED")  # PENDING_APPROVAL, EXECUTED, REJECTED, FAILED
    
    # Human-in-the-loop
    requires_human_approval = Column(Boolean, default=False)
    human_approved = Column(Boolean, nullable=True)
    approver = Column(String(255), nullable=True)
    
    # Verification & Outcome Tracking
    result = Column(String(100), default="PENDING")  # SUCCESS, RECOVERED, PENDING, FAILED, CANCELLED

    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), index=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    recovery_case = relationship("RecoveryCase", back_populates="agent_actions")
