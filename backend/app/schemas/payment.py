"""
RecoverAI - Payment, Order & Payment Link Schemas
"""

from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel

class OrderCreate(BaseModel):
    customer_id: str
    amount: float
    currency: str = "INR"
    notes: Optional[str] = None

class OrderResponse(BaseModel):
    id: str
    order_id: str
    customer_id: str
    amount: float
    currency: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class PaymentCreate(BaseModel):
    order_id: Optional[str] = None
    customer_id: str
    amount: float
    currency: str = "INR"
    status: str = "SUCCESS"  # SUCCESS, FAILED, PENDING, AUTHORIZED, REFUNDED, PARTIALLY_PAID
    method: str = "upi"
    failure_reason: Optional[str] = None
    error_code: Optional[str] = None

class PaymentResponse(BaseModel):
    id: str
    payment_id: str
    order_id: Optional[str]
    customer_id: str
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    amount: float
    currency: str
    status: str
    method: str
    failure_reason: Optional[str]
    error_code: Optional[str]
    retry_count: int
    created_at: datetime

    class Config:
        from_attributes = True

class PaymentLinkCreate(BaseModel):
    case_id: Optional[str] = None
    customer_id: str
    amount: float
    description: Optional[str] = None
    expire_in_days: int = 3

class PaymentLinkResponse(BaseModel):
    id: str
    link_id: str
    case_id: Optional[str]
    customer_id: str
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    amount: float
    currency: str
    description: Optional[str]
    short_url: str
    status: str
    expire_by: Optional[datetime]
    paid_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True
