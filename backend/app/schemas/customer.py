"""
RecoverAI - Customer Schemas
"""

from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel

class CustomerBase(BaseModel):
    customer_id: str
    name: str
    email: str
    phone: Optional[str] = None
    segment: str = "retail"
    clv: float = 0.0
    total_payments: int = 0
    successful_payments: int = 0
    failed_payments: int = 0
    recovered_payments: int = 0
    previous_recovery_rate: float = 0.75
    average_payment_delay_days: float = 2.0
    average_transaction_amount: float = 5000.0
    risk_score: float = 25.0
    risk_category: str = "LOW"

class CustomerCreate(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    segment: str = "retail"
    average_transaction_amount: float = 5000.0

class CustomerResponse(CustomerBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class CustomerTimelineEvent(BaseModel):
    timestamp: datetime
    type: str  # ORDER_CREATED, PAYMENT_FAILED, REMINDER_SENT, PAYMENT_LINK_CREATED, PAYMENT_COMPLETED
    title: str
    description: str
    amount: Optional[float] = None
    status: Optional[str] = None

class CustomerDetailResponse(CustomerResponse):
    timeline: List[CustomerTimelineEvent] = []
