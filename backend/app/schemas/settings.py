"""
RecoverAI - Audit Log & System Settings Schemas
"""

from typing import Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class AuditLogItem(BaseModel):
    id: str
    timestamp: datetime
    actor: str
    action: str
    entity_type: str
    entity_id: Optional[str]
    old_value: Optional[Dict[str, Any]] = None
    new_value: Optional[Dict[str, Any]] = None
    metadata_json: Optional[Dict[str, Any]] = None

    class Config:
        from_attributes = True

class SystemSettingsUpdate(BaseModel):
    razorpay_key_id: Optional[str] = None
    razorpay_key_secret: Optional[str] = None
    razorpay_webhook_secret: Optional[str] = None
    llm_provider: Optional[str] = None
    llm_model: Optional[str] = None
    llm_temperature: Optional[float] = None
    agent_enabled: Optional[bool] = None
    auto_actions_enabled: Optional[bool] = None
    auto_action_max_amount: Optional[float] = None
    human_approval_threshold: Optional[float] = None
    max_retry_attempts: Optional[int] = None
    reminder_interval_days: Optional[int] = None

class SystemSettingsResponse(BaseModel):
    razorpay_connected: bool
    razorpay_mode: str  # TEST_MODE or DEMO_SANDBOX
    razorpay_key_id_masked: str
    webhook_status: str  # ACTIVE or PENDING_CONFIG
    llm_provider: str
    llm_model: str
    llm_temperature: float
    agent_enabled: bool
    auto_actions_enabled: bool
    auto_action_max_amount: float
    human_approval_threshold: float
    max_retry_attempts: int
    reminder_interval_days: int
    demo_mode: bool
