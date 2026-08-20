"""
RecoverAI - System Settings Router
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.models.settings import SystemSetting
from app.schemas.settings import SystemSettingsResponse, SystemSettingsUpdate
from app.payments.razorpay_client import razorpay_client
from app.services.audit_service import log_audit_event

router = APIRouter(prefix="/settings", tags=["Settings"])

@router.get("", response_model=SystemSettingsResponse)
def get_system_settings(db: Session = Depends(get_db)):
    """Retrieves current application settings without exposing private keys."""
    key_id = settings.RAZORPAY_KEY_ID
    masked_key = f"{key_id[:6]}...{key_id[-4:]}" if len(key_id) > 10 else "rzp_test_demo_sandbox"

    return SystemSettingsResponse(
        razorpay_connected=razorpay_client.is_connected(),
        razorpay_mode=razorpay_client.get_mode_name(),
        razorpay_key_id_masked=masked_key,
        webhook_status="ACTIVE",
        llm_provider=settings.LLM_PROVIDER.upper(),
        llm_model=settings.LLM_MODEL,
        llm_temperature=settings.LLM_TEMPERATURE,
        agent_enabled=settings.AGENT_ENABLED,
        auto_actions_enabled=settings.AUTO_ACTIONS_ENABLED,
        auto_action_max_amount=settings.AUTO_ACTION_MAX_AMOUNT,
        human_approval_threshold=settings.HUMAN_APPROVAL_THRESHOLD,
        max_retry_attempts=settings.MAX_RETRY_ATTEMPTS,
        reminder_interval_days=settings.REMINDER_INTERVAL_DAYS,
        demo_mode=settings.DEMO_MODE
    )

@router.put("", response_model=SystemSettingsResponse)
def update_system_settings(update_data: SystemSettingsUpdate, db: Session = Depends(get_db)):
    """Updates runtime settings and logs an audit record."""
    old_state = {
        "auto_action_max_amount": settings.AUTO_ACTION_MAX_AMOUNT,
        "human_approval_threshold": settings.HUMAN_APPROVAL_THRESHOLD,
        "agent_enabled": settings.AGENT_ENABLED,
        "auto_actions_enabled": settings.AUTO_ACTIONS_ENABLED
    }

    if update_data.auto_action_max_amount is not None:
        settings.AUTO_ACTION_MAX_AMOUNT = update_data.auto_action_max_amount
    if update_data.human_approval_threshold is not None:
        settings.HUMAN_APPROVAL_THRESHOLD = update_data.human_approval_threshold
    if update_data.agent_enabled is not None:
        settings.AGENT_ENABLED = update_data.agent_enabled
    if update_data.auto_actions_enabled is not None:
        settings.AUTO_ACTIONS_ENABLED = update_data.auto_actions_enabled
    if update_data.max_retry_attempts is not None:
        settings.MAX_RETRY_ATTEMPTS = update_data.max_retry_attempts
    if update_data.reminder_interval_days is not None:
        settings.REMINDER_INTERVAL_DAYS = update_data.reminder_interval_days
    if update_data.llm_provider is not None:
        settings.LLM_PROVIDER = update_data.llm_provider
    if update_data.llm_model is not None:
        settings.LLM_MODEL = update_data.llm_model
    if update_data.llm_temperature is not None:
        settings.LLM_TEMPERATURE = update_data.llm_temperature

    log_audit_event(
        db=db,
        actor="ADMIN",
        action="SETTINGS_UPDATED",
        entity_type="SystemSetting",
        old_value=old_state,
        new_value=update_data.model_dump(exclude_unset=True)
    )

    return get_system_settings(db)
