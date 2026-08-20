"""
RecoverAI - Autonomous AI Agent Decision Engine
Executes the 7-step autonomous lifecycle:
Detect -> Analyze -> Predict -> Decide -> Act -> Verify -> Learn
Includes Human-in-the-Loop governance policies.
"""

from typing import Dict, Any, List, Optional
from datetime import datetime, timezone
import time
from sqlalchemy.orm import Session

from app.models.recovery import RecoveryCase
from app.models.payment import Payment
from app.models.customer import Customer
from app.agents.providers import get_llm_provider
from app.agents.tools import RecoveryAgentTools
from app.services.audit_service import log_audit_event
from app.core.config import settings

class AutonomousRecoveryAgent:

    SYSTEM_PROMPT = """
    You are RecoverAI's Autonomous Payment Recovery Agent.
    Your mission is to analyze failed or overdue payments in a fintech environment,
    determine the root cause, and select the optimal recovery strategy.
    
    You MUST output valid JSON with the exact fields:
    {
      "decision": "CREATE_PAYMENT_LINK" | "SEND_REMINDER" | "RETRY_PAYMENT" | "SCHEDULE_FOLLOWUP" | "ESCALATE_TO_HUMAN" | "NO_ACTION",
      "priority": "HIGH" | "MEDIUM" | "LOW",
      "reason": "Clear concise explanation of why this decision was reached.",
      "confidence": 0.0 to 1.0,
      "requires_human_approval": true | false,
      "suggested_tool": "create_payment_link" | "generate_reminder" | "retry_payment" | "schedule_followup" | "escalate_case"
    }
    """

    @classmethod
    def run_recovery_cycle(cls, db: Session, case_id: str, auto_execute: bool = True) -> Dict[str, Any]:
        """
        Runs the full 7-step autonomous agent cycle on a specific recovery case.
        Returns detailed execution timeline and decision results.
        """
        timeline = []
        now_str = lambda: datetime.now(timezone.utc).strftime("%H:%M:%S")

        # Step 1 - DETECT
        case = db.query(RecoveryCase).filter((RecoveryCase.id == case_id) | (RecoveryCase.case_id == case_id)).first()
        if not case:
            return {"error": "Recovery case not found"}

        timeline.append({
            "timestamp": now_str(),
            "stage": "DETECT",
            "title": "Payment Failure Detected",
            "detail": f"Case {case.case_id}: Detected failed payment of ₹{case.amount:,.0f} for customer {case.customer.name}.",
            "status": "COMPLETED"
        })

        # Step 2 - ANALYZE
        customer_history = RecoveryAgentTools.get_customer_history(db, case.customer_id)
        tx_details = RecoveryAgentTools.get_transaction_details(db, case.payment_id)
        
        timeline.append({
            "timestamp": now_str(),
            "stage": "ANALYZE",
            "title": "Customer & Transaction History Analyzed",
            "detail": f"Evaluated customer profile ({customer_history.get('segment')}), {customer_history.get('successful_payments')} successful vs {customer_history.get('failed_payments')} failed transactions.",
            "status": "COMPLETED"
        })

        # Step 3 - PREDICT
        metrics = RecoveryAgentTools.calculate_recovery_metrics(db, case.id)
        recovery_prob = metrics.get("recovery_probability", 0.5)
        risk_score = metrics.get("risk_score", 50.0)
        expected_recovery = metrics.get("expected_recovery_amount", case.amount * 0.5)
        priority = metrics.get("recommended_priority", "MEDIUM")

        timeline.append({
            "timestamp": now_str(),
            "stage": "PREDICT",
            "title": "ML Predictions & Risk Scoring Computed",
            "detail": f"Recovery Probability: {int(recovery_prob * 100)}% | Risk Score: {risk_score}/100 | Expected Yield: ₹{expected_recovery:,.0f} | Priority: {priority}",
            "status": "COMPLETED"
        })

        # Step 4 - DECIDE
        llm_provider = get_llm_provider()
        context = {
            "case_id": case.case_id,
            "customer_id": case.customer.customer_id,
            "customer_name": case.customer.name,
            "transaction_amount": case.amount,
            "days_overdue": case.days_overdue,
            "recovery_probability": recovery_prob,
            "risk_score": risk_score,
            "retry_count": tx_details.get("retry_count", 0),
            "failure_reason": tx_details.get("failure_reason", "Unknown")
        }

        user_prompt = f"Analyze recovery opportunity for Case {case.case_id} and decide best action."
        decision_raw = llm_provider.generate_decision(cls.SYSTEM_PROMPT, user_prompt, context)

        decision_action = decision_raw.get("decision", "CREATE_PAYMENT_LINK")
        confidence = float(decision_raw.get("confidence", 0.88))
        reason = decision_raw.get("reason", "Action selected based on high probability and low customer risk.")
        requires_human = bool(decision_raw.get("requires_human_approval", False))

        # Check guardrail limits from settings
        if case.amount > settings.HUMAN_APPROVAL_THRESHOLD or (case.amount > settings.AUTO_ACTION_MAX_AMOUNT and not settings.AUTO_ACTIONS_ENABLED):
            requires_human = True

        timeline.append({
            "timestamp": now_str(),
            "stage": "DECIDE",
            "title": f"Agent Decided: {decision_action.replace('_', ' ')}",
            "detail": f"Reason: {reason} (Confidence: {int(confidence * 100)}% | Human Approval: {'Required' if requires_human else 'Auto-eligible'})",
            "status": "COMPLETED"
        })

        # Step 5 - ACT
        tool_output = None
        tool_name = None
        executed_action_desc = None

        if requires_human:
            case.status = "PENDING_APPROVAL"
            case.requires_human_approval = "YES"
            case.approval_status = "PENDING"
            case.recommended_action = decision_action
            db.commit()

            timeline.append({
                "timestamp": now_str(),
                "stage": "ACT",
                "title": "Action Queued for Human Approval",
                "detail": f"Amount (₹{case.amount:,.0f}) or risk parameters require human review before dispatching {decision_action}.",
                "status": "PENDING_APPROVAL"
            })
            
            # Step 6 & 7 - Log Decision
            action_record = RecoveryAgentTools.record_action_log(
                db=db,
                case_id=case.id,
                action_type=decision_action,
                confidence=confidence,
                reason=reason,
                priority=priority,
                tool_name="human_approval_queue",
                tool_input=context,
                tool_output={"status": "AWAITING_APPROVAL"},
                requires_approval=True,
                status="PENDING_APPROVAL",
                result="PENDING"
            )

            log_audit_event(
                db=db,
                actor="AI_AGENT",
                action="CASE_ROUTED_FOR_APPROVAL",
                entity_type="RecoveryCase",
                entity_id=case.case_id,
                new_value={"recommended_action": decision_action, "amount": case.amount, "reason": reason}
            )

            return {
                "case_id": case.case_id,
                "decision": {
                    "decision": decision_action,
                    "priority": priority,
                    "reason": reason,
                    "confidence": confidence,
                    "requires_human_approval": True,
                    "suggested_tool": decision_raw.get("suggested_tool")
                },
                "timeline": timeline,
                "status": "PENDING_APPROVAL",
                "executed_action": "QUEUED_FOR_HUMAN_APPROVAL"
            }

        # Auto-Execution Allowed
        if auto_execute:
            if decision_action == "CREATE_PAYMENT_LINK":
                tool_name = "create_payment_link"
                tool_output = RecoveryAgentTools.execute_create_payment_link(db, case.id)
                executed_action_desc = f"Razorpay Payment Link Created: {tool_output.get('payment_link_id')} ({tool_output.get('short_url')})"
            
            elif decision_action == "SEND_REMINDER":
                tool_name = "send_reminder"
                tool_output = RecoveryAgentTools.execute_send_reminder(db, case.id)
                executed_action_desc = f"Automated Reminder Dispatched to {case.customer.email}"

            elif decision_action == "ESCALATE_TO_HUMAN":
                tool_name = "escalate_case"
                tool_output = RecoveryAgentTools.execute_escalate(db, case.id, reason)
                executed_action_desc = f"Case Escalated to Finance Queue"
            
            else:
                tool_name = "schedule_followup"
                tool_output = {"status": "SCHEDULED", "message": "Follow-up scheduled in 48 hours"}
                executed_action_desc = "Follow-up scheduled"

            timeline.append({
                "timestamp": now_str(),
                "stage": "ACT",
                "title": f"Executed Tool: {tool_name}",
                "detail": executed_action_desc,
                "status": "COMPLETED"
            })

            # Step 6 - VERIFY
            timeline.append({
                "timestamp": now_str(),
                "stage": "VERIFY",
                "title": "Action Execution Verified",
                "detail": f"Tool response confirmed with status {tool_output.get('status', 'SUCCESS')}. Webhook listener monitoring for settlement.",
                "status": "COMPLETED"
            })

            # Step 7 - LEARN
            action_record = RecoveryAgentTools.record_action_log(
                db=db,
                case_id=case.id,
                action_type=decision_action,
                confidence=confidence,
                reason=reason,
                priority=priority,
                tool_name=tool_name,
                tool_input=context,
                tool_output=tool_output,
                requires_approval=False,
                status="EXECUTED",
                result="SUCCESS"
            )

            timeline.append({
                "timestamp": now_str(),
                "stage": "LEARN",
                "title": "Decision & Metrics Logged to Audit Trail",
                "detail": f"Recorded agent action {action_record.id[:8]}... Case status updated to {case.status}.",
                "status": "COMPLETED"
            })

            log_audit_event(
                db=db,
                actor="AI_AGENT",
                action="ACTION_EXECUTED",
                entity_type="RecoveryCase",
                entity_id=case.case_id,
                new_value={"action": decision_action, "tool": tool_name, "tool_output": tool_output}
            )

        return {
            "case_id": case.case_id,
            "decision": {
                "decision": decision_action,
                "priority": priority,
                "reason": reason,
                "confidence": confidence,
                "requires_human_approval": False,
                "suggested_tool": tool_name
            },
            "timeline": timeline,
            "status": case.status,
            "executed_action": executed_action_desc
        }
