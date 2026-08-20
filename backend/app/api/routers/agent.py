"""
RecoverAI - Autonomous AI Agent Router
"""

from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.core.database import get_db
from app.models.recovery import RecoveryCase
from app.models.agent_action import AgentAction
from app.schemas.agent import AgentRunRequest, AgentRunResponse, AgentActionLogItem
from app.agents.decision_engine import AutonomousRecoveryAgent
from app.core.config import settings

router = APIRouter(prefix="/agent", tags=["AI Agent"])

@router.get("/status")
def get_agent_status(db: Session = Depends(get_db)):
    """Provides real-time health, activity status, and pending approval metrics."""
    pending_approvals = db.query(RecoveryCase).filter(RecoveryCase.status == "PENDING_APPROVAL").count()
    active_monitoring_cases = db.query(RecoveryCase).filter(RecoveryCase.status.in_(["DETECTED", "ACTION_TAKEN"])).count()
    actions_executed_today = db.query(AgentAction).filter(AgentAction.execution_status == "EXECUTED").count()

    return {
        "agent_name": "RecoverAI Autonomous Payment Agent",
        "version": "v1.4-agentic",
        "status": "ACTIVE" if settings.AGENT_ENABLED else "PAUSED",
        "mode": "AUTONOMOUS_WITH_GUARDRAILS",
        "llm_provider": settings.LLM_PROVIDER.upper(),
        "model": settings.LLM_MODEL,
        "auto_actions_enabled": settings.AUTO_ACTIONS_ENABLED,
        "auto_action_limit_inr": settings.AUTO_ACTION_MAX_AMOUNT,
        "human_approval_threshold_inr": settings.HUMAN_APPROVAL_THRESHOLD,
        "pending_approvals_count": pending_approvals,
        "active_monitoring_count": active_monitoring_cases,
        "actions_executed_count": actions_executed_today,
        "uptime": "99.98%"
    }

@router.post("/run", response_model=AgentRunResponse)
def run_agent_cycle(request: AgentRunRequest, db: Session = Depends(get_db)):
    """Triggers the 7-step autonomous recovery cycle on a specific case."""
    if not request.case_id:
        # Find first detected case
        case = db.query(RecoveryCase).filter(RecoveryCase.status.in_(["DETECTED", "PENDING_APPROVAL"])).first()
        if not case:
            case = db.query(RecoveryCase).first()
        if not case:
            raise HTTPException(status_code=404, detail="No recovery cases available to run agent.")
        case_id = case.id
    else:
        case = db.query(RecoveryCase).filter((RecoveryCase.id == request.case_id) | (RecoveryCase.case_id == request.case_id)).first()
        if not case:
            raise HTTPException(status_code=404, detail="Specified recovery case not found")
        case_id = case.id

    result = AutonomousRecoveryAgent.run_recovery_cycle(db, case_id, auto_execute=True)
    return result

@router.get("/actions")
def list_agent_actions(
    case_id: Optional[str] = None,
    action_type: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Retrieves full audit log of AI decisions, confidence levels, and tool executions."""
    query = db.query(AgentAction).join(RecoveryCase)

    if case_id:
        query = query.filter((RecoveryCase.case_id == case_id) | (RecoveryCase.id == case_id))

    if action_type and action_type != "ALL":
        query = query.filter(AgentAction.action_type == action_type)

    total = query.count()
    actions = query.order_by(desc(AgentAction.created_at)).offset((page - 1) * page_size).limit(page_size).all()

    items = []
    for a in actions:
        items.append({
            "id": a.id,
            "timestamp": a.created_at,
            "case_id": a.case_id,
            "case_code": a.recovery_case.case_id if a.recovery_case else "N/A",
            "customer_name": a.recovery_case.customer.name if a.recovery_case and a.recovery_case.customer else "Unknown",
            "amount": a.recovery_case.amount if a.recovery_case else 0.0,
            "action_type": a.action_type,
            "confidence": a.confidence,
            "reason": a.reason,
            "priority": a.priority,
            "tool_name": a.tool_name,
            "tool_input": a.tool_input,
            "tool_output": a.tool_output,
            "execution_status": a.execution_status,
            "requires_human_approval": a.requires_human_approval,
            "human_approved": a.human_approved,
            "result": a.result
        })

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "actions": items
    }
