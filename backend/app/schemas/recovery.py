"""
RecoverAI - Recovery Case & AI Explanation Schemas
"""

from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel
from app.schemas.customer import CustomerResponse
from app.schemas.payment import PaymentResponse

class AIFactorExplanation(BaseModel):
    factor: str
    value: str
    impact: str  # POSITIVE, NEGATIVE, NEUTRAL
    description: str

class AIExplanationResponse(BaseModel):
    summary: str
    why_priority: List[str]
    key_drivers: List[AIFactorExplanation]
    model_confidence: float
    recommended_strategy: str

class RecoveryCaseBase(BaseModel):
    case_id: str
    amount: float
    currency: str = "INR"
    days_overdue: int = 1
    status: str = "DETECTED"  # DETECTED, ANALYZING, PENDING_APPROVAL, ACTION_TAKEN, RECOVERED, FAILED, ESCALATED
    recovery_probability: float = 0.5
    risk_score: float = 50.0
    expected_recovery_amount: float = 0.0
    recommended_priority: str = "MEDIUM"  # HIGH, MEDIUM, LOW
    recommended_action: str = "CREATE_PAYMENT_LINK"
    requires_human_approval: str = "NO"
    approval_status: str = "NONE"

class RecoveryCaseListItem(RecoveryCaseBase):
    id: str
    payment_id: str
    customer_id: str
    customer_name: str
    customer_email: str
    payment_method: str
    failure_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class RecoveryCaseDetail(RecoveryCaseBase):
    id: str
    payment_id: str
    customer_id: str
    customer: CustomerResponse
    payment: PaymentResponse
    ai_reasoning: Optional[str] = None
    ai_explanation: Optional[Dict[str, Any]] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class CaseApprovalRequest(BaseModel):
    action: str = "APPROVE"  # APPROVE, REJECT, MODIFY
    modified_action: Optional[str] = None  # e.g. "SEND_REMINDER", "CREATE_PAYMENT_LINK"
    notes: Optional[str] = None
