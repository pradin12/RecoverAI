"""
RecoverAI - Recovery Center & Case Lifecycle Router
"""

from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc

from app.core.database import get_db
from app.models.recovery import RecoveryCase
from app.models.customer import Customer
from app.models.payment import Payment
from app.schemas.recovery import (
    RecoveryCaseListItem,
    RecoveryCaseDetail,
    CaseApprovalRequest,
    AIExplanationResponse
)
from app.agents.decision_engine import AutonomousRecoveryAgent
from app.agents.tools import RecoveryAgentTools
from app.services.audit_service import log_audit_event

router = APIRouter(prefix="/recovery", tags=["Recovery Center"])

@router.get("/cases")
def list_recovery_cases(
    status: Optional[str] = Query(None, description="Filter by status: DETECTED, ACTION_TAKEN, PENDING_APPROVAL, RECOVERED, ESCALATED"),
    risk_priority: Optional[str] = Query(None, description="Filter by priority: HIGH, MEDIUM, LOW"),
    search: Optional[str] = Query(None, description="Search customer name or case ID"),
    sort_by: str = Query("created_at", description="Field to sort by"),
    sort_order: str = Query("desc", description="asc or desc"),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    db: Session = Depends(get_db)
):
    query = db.query(RecoveryCase).join(Customer, RecoveryCase.customer_id == Customer.id).join(Payment, RecoveryCase.payment_id == Payment.id)

    if status and status != "ALL":
        query = query.filter(RecoveryCase.status == status)

    if risk_priority and risk_priority != "ALL":
        query = query.filter(RecoveryCase.recommended_priority == risk_priority)

    if search:
        search_fmt = f"%{search}%"
        query = query.filter(
            (RecoveryCase.case_id.ilike(search_fmt)) |
            (Customer.name.ilike(search_fmt)) |
            (Customer.email.ilike(search_fmt))
        )

    # Sorting
    sort_column = getattr(RecoveryCase, sort_by, RecoveryCase.created_at)
    query = query.order_by(desc(sort_column) if sort_order.lower() == "desc" else asc(sort_column))

    total = query.count()
    items = query.offset((page - 1) * page_size).limit(page_size).all()

    results = []
    for c in items:
        results.append({
            "id": c.id,
            "case_id": c.case_id,
            "payment_id": c.payment.payment_id if c.payment else "N/A",
            "customer_id": c.customer.customer_id if c.customer else "N/A",
            "customer_name": c.customer.name if c.customer else "Unknown",
            "customer_email": c.customer.email if c.customer else "Unknown",
            "amount": c.amount,
            "currency": c.currency,
            "days_overdue": c.days_overdue,
            "status": c.status,
            "recovery_probability": c.recovery_probability,
            "risk_score": c.risk_score,
            "expected_recovery_amount": c.expected_recovery_amount,
            "recommended_priority": c.recommended_priority,
            "recommended_action": c.recommended_action,
            "payment_method": c.payment.method if c.payment else "upi",
            "failure_reason": c.payment.failure_reason if c.payment else "Failed",
            "requires_human_approval": c.requires_human_approval,
            "approval_status": c.approval_status,
            "created_at": c.created_at,
            "updated_at": c.updated_at
        })

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "cases": results
    }

@router.get("/cases/{case_id_or_code}", response_model=RecoveryCaseDetail)
def get_recovery_case(case_id_or_code: str, db: Session = Depends(get_db)):
    case = db.query(RecoveryCase).filter(
        (RecoveryCase.id == case_id_or_code) | (RecoveryCase.case_id == case_id_or_code)
    ).first()
    if not case:
        raise HTTPException(status_code=404, detail="Recovery case not found")
    return case

@router.post("/cases/{case_id_or_code}/analyze")
def trigger_case_analysis(case_id_or_code: str, db: Session = Depends(get_db)):
    """Runs on-demand ML evaluation & AI explanation for a case."""
    case = db.query(RecoveryCase).filter(
        (RecoveryCase.id == case_id_or_code) | (RecoveryCase.case_id == case_id_or_code)
    ).first()
    if not case:
        raise HTTPException(status_code=404, detail="Recovery case not found")

    metrics = RecoveryAgentTools.calculate_recovery_metrics(db, case.id)
    return {
        "message": f"AI Analysis refreshed for Case {case.case_id}",
        "metrics": metrics
    }

@router.post("/cases/{case_id_or_code}/approve")
def approve_recovery_case(
    case_id_or_code: str,
    approval: CaseApprovalRequest,
    db: Session = Depends(get_db)
):
    """Human Approves the AI recommended action and executes the payment tool."""
    case = db.query(RecoveryCase).filter(
        (RecoveryCase.id == case_id_or_code) | (RecoveryCase.case_id == case_id_or_code)
    ).first()
    if not case:
        raise HTTPException(status_code=404, detail="Recovery case not found")

    case.approval_status = "APPROVED"
    case.requires_human_approval = "NO"
    case.approval_notes = approval.notes or "Approved by Human Reviewer"

    # Execute action
    action_to_run = approval.modified_action or case.recommended_action or "CREATE_PAYMENT_LINK"
    tool_result = {}

    if action_to_run == "CREATE_PAYMENT_LINK":
        tool_result = RecoveryAgentTools.execute_create_payment_link(db, case.id)
    elif action_to_run == "SEND_REMINDER":
        tool_result = RecoveryAgentTools.execute_send_reminder(db, case.id)
    else:
        case.status = "ACTION_TAKEN"
        tool_result = {"status": "SUCCESS", "action": action_to_run}

    # Record action log
    RecoveryAgentTools.record_action_log(
        db=db,
        case_id=case.id,
        action_type=action_to_run,
        confidence=0.95,
        reason=f"Human Approved action: {approval.notes or 'Proceeding with recommended strategy'}",
        priority=case.recommended_priority,
        tool_name="human_approved_execution",
        tool_input={"action": action_to_run},
        tool_output=tool_result,
        requires_approval=True,
        status="EXECUTED",
        result="SUCCESS"
    )

    log_audit_event(
        db=db,
        actor="FINANCE_MANAGER",
        action="HUMAN_APPROVAL_EXECUTED",
        entity_type="RecoveryCase",
        entity_id=case.case_id,
        new_value={"action": action_to_run, "tool_result": tool_result}
    )

    return {
        "status": "APPROVED",
        "case_id": case.case_id,
        "message": f"Action {action_to_run} successfully executed for Case {case.case_id}",
        "tool_result": tool_result
    }

@router.post("/cases/{case_id_or_code}/reject")
def reject_recovery_case(
    case_id_or_code: str,
    approval: CaseApprovalRequest,
    db: Session = Depends(get_db)
):
    """Human Rejects the AI recommended recovery action."""
    case = db.query(RecoveryCase).filter(
        (RecoveryCase.id == case_id_or_code) | (RecoveryCase.case_id == case_id_or_code)
    ).first()
    if not case:
        raise HTTPException(status_code=404, detail="Recovery case not found")

    case.approval_status = "REJECTED"
    case.status = "ESCALATED"
    case.approval_notes = approval.notes or "Rejected by Human Reviewer"
    db.commit()

    log_audit_event(
        db=db,
        actor="FINANCE_MANAGER",
        action="HUMAN_ACTION_REJECTED",
        entity_type="RecoveryCase",
        entity_id=case.case_id,
        new_value={"notes": approval.notes}
    )

    return {
        "status": "REJECTED",
        "case_id": case.case_id,
        "message": f"Action rejected for Case {case.case_id}. Case moved to escalated status."
    }
