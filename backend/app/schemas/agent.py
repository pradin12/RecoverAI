"""
RecoverAI - Agent & Decision Schemas
"""

from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class AgentDecisionOutput(BaseModel):
    decision: str  # RETRY_PAYMENT, CREATE_PAYMENT_LINK, SEND_REMINDER, SCHEDULE_FOLLOWUP, ESCALATE_TO_HUMAN, NO_ACTION
    priority: str  # HIGH, MEDIUM, LOW
    reason: str
    confidence: float
    requires_human_approval: bool
    suggested_tool: Optional[str] = None
    tool_parameters: Optional[Dict[str, Any]] = None

class AgentTimelineStep(BaseModel):
    timestamp: str
    stage: str  # DETECT, ANALYZE, PREDICT, DECIDE, ACT, VERIFY, LEARN
    title: str
    detail: str
    status: str = "COMPLETED"  # RUNNING, COMPLETED, PENDING_APPROVAL, FAILED

class AgentRunRequest(BaseModel):
    case_id: Optional[str] = None
    batch_mode: bool = False
    limit: int = 10

class AgentRunResponse(BaseModel):
    case_id: str
    decision: AgentDecisionOutput
    timeline: List[AgentTimelineStep]
    status: str
    executed_action: Optional[str] = None

class AgentActionLogItem(BaseModel):
    id: str
    timestamp: datetime
    case_id: str
    case_code: Optional[str] = None
    customer_name: Optional[str] = None
    amount: Optional[float] = None
    action_type: str
    confidence: float
    reason: str
    priority: str
    tool_name: Optional[str] = None
    execution_status: str
    requires_human_approval: bool
    human_approved: Optional[bool] = None
    result: str

    class Config:
        from_attributes = True
