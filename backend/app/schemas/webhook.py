"""
RecoverAI - Webhook & Simulator Schemas
"""

from typing import Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class RazorpayWebhookPayload(BaseModel):
    entity: str = "event"
    account_id: Optional[str] = "acc_test_recoverai"
    event: str
    contains: list = []
    payload: Dict[str, Any]
    created_at: Optional[int] = None

class WebhookResponse(BaseModel):
    status: str
    message: str
    event_id: Optional[str] = None
    action_taken: Optional[str] = None

class WebhookLogItem(BaseModel):
    id: str
    event_id: str
    event_type: str
    signature_verified: bool
    processed: bool
    status: str
    error: Optional[str] = None
    received_at: datetime
    processed_at: Optional[datetime] = None
    payload: Dict[str, Any]

    class Config:
        from_attributes = True

class SimulationTriggerRequest(BaseModel):
    scenario: str  # SCENARIO_1_FAILURE_DETECT, SCENARIO_2_HIGH_VALUE_REVIEW, SCENARIO_3_AUTO_PAYMENT_LINK, SCENARIO_4_PAYMENT_RECOVERED
    customer_id: Optional[str] = None
    amount: Optional[float] = None
    payment_method: Optional[str] = "upi"

class SimulationResult(BaseModel):
    scenario: str
    message: str
    case_id: Optional[str] = None
    status: str
    details: Dict[str, Any]
