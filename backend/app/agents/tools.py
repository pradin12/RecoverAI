"""
RecoverAI - Agent Tools Subsystem
Safe, validated, deterministic tools available for LLM function execution.
"""

from typing import Dict, Any, Optional
import time
from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session
from app.models.customer import Customer
from app.models.payment import Payment
from app.models.recovery import RecoveryCase
from app.models.payment_link import PaymentLink
from app.models.agent_action import AgentAction
from app.payments.razorpay_client import razorpay_client
from app.ml.inference_service import run_recovery_prediction
from app.ml.risk_engine import calculate_risk_score as calc_risk
from app.ml.explanation_engine import generate_ai_explanation

class RecoveryAgentTools:

    @staticmethod
    def get_customer_history(db: Session, customer_id: str) -> Dict[str, Any]:
        """Retrieves customer financial history and metrics."""
        customer = db.query(Customer).filter((Customer.id == customer_id) | (Customer.customer_id == customer_id)).first()
        if not customer:
            return {"error": "Customer not found"}
        
        return {
            "customer_id": customer.customer_id,
            "name": customer.name,
            "email": customer.email,
            "segment": customer.segment,
            "clv": customer.clv,
            "total_payments": customer.total_payments,
            "successful_payments": customer.successful_payments,
            "failed_payments": customer.failed_payments,
            "previous_recovery_rate": customer.previous_recovery_rate,
            "average_transaction_amount": customer.average_transaction_amount,
            "risk_score": customer.risk_score,
            "risk_category": customer.risk_category
        }

    @staticmethod
    def get_transaction_details(db: Session, payment_id: str) -> Dict[str, Any]:
        """Retrieves failed payment diagnostics."""
        payment = db.query(Payment).filter((Payment.id == payment_id) | (Payment.payment_id == payment_id)).first()
        if not payment:
            return {"error": "Payment not found"}
        
        return {
            "payment_id": payment.payment_id,
            "amount": payment.amount,
            "currency": payment.currency,
            "status": payment.status,
            "method": payment.method,
            "failure_reason": payment.failure_reason,
            "error_code": payment.error_code,
            "retry_count": payment.retry_count,
            "created_at": payment.created_at.isoformat()
        }

    @staticmethod
    def calculate_recovery_metrics(db: Session, case_id: str) -> Dict[str, Any]:
        """Runs ML inference, risk calculation, and explanation generation for a case."""
        case = db.query(RecoveryCase).filter((RecoveryCase.id == case_id) | (RecoveryCase.case_id == case_id)).first()
        if not case:
            return {"error": "Case not found"}

        customer = case.customer
        payment = case.payment

        # ML Prediction
        customer_age_days = (datetime.now(timezone.utc) - customer.created_at.replace(tzinfo=timezone.utc)).days if customer.created_at else 180
        pred_res = run_recovery_prediction(
            customer_age_days=customer_age_days,
            customer_segment=customer.segment,
            previous_transactions=customer.total_payments,
            successful_transactions=customer.successful_payments,
            failed_transactions=customer.failed_payments,
            previous_recovery_rate=customer.previous_recovery_rate,
            transaction_amount=case.amount,
            average_transaction_amount=customer.average_transaction_amount,
            days_overdue=case.days_overdue,
            retry_count=payment.retry_count if payment else 0,
            payment_method=payment.method if payment else "upi"
        )

        # Risk Calculation
        risk_score, risk_cat, risk_factors = calc_risk(
            transaction_amount=case.amount,
            average_transaction_amount=customer.average_transaction_amount,
            days_overdue=case.days_overdue,
            failed_transactions=customer.failed_payments,
            successful_transactions=customer.successful_payments,
            previous_recovery_rate=customer.previous_recovery_rate,
            retry_count=payment.retry_count if payment else 0
        )

        # Explainability
        explanation = generate_ai_explanation(
            customer_name=customer.name,
            amount=case.amount,
            recovery_probability=pred_res["recovery_probability"],
            risk_score=risk_score,
            days_overdue=case.days_overdue,
            successful_tx=customer.successful_payments,
            failed_tx=customer.failed_payments,
            average_tx=customer.average_transaction_amount,
            previous_recovery_rate=customer.previous_recovery_rate,
            retry_count=payment.retry_count if payment else 0,
            recommended_action=case.recommended_action
        )

        # Update case entity
        case.recovery_probability = pred_res["recovery_probability"]
        case.risk_score = risk_score
        case.expected_recovery_amount = pred_res["expected_recovery_amount"]
        case.recommended_priority = pred_res["recommended_priority"]
        case.ai_reasoning = explanation["summary"]
        case.ai_explanation = explanation
        db.commit()

        return {
            "recovery_probability": case.recovery_probability,
            "risk_score": case.risk_score,
            "expected_recovery_amount": case.expected_recovery_amount,
            "recommended_priority": case.recommended_priority,
            "explanation": explanation
        }

    @staticmethod
    def execute_create_payment_link(db: Session, case_id: str) -> Dict[str, Any]:
        """Creates a Razorpay Test Mode Payment Link for the recovery case."""
        case = db.query(RecoveryCase).filter((RecoveryCase.id == case_id) | (RecoveryCase.case_id == case_id)).first()
        if not case:
            return {"error": "Case not found"}

        customer = case.customer
        # Call Razorpay client
        rzp_link = razorpay_client.create_payment_link(
            customer_name=customer.name,
            customer_email=customer.email,
            customer_phone=customer.phone,
            amount=case.amount,
            description=f"Invoice Recovery for Case {case.case_id}",
            reference_id=case.case_id,
            expire_in_days=3
        )

        # Persist payment link
        payment_link = PaymentLink(
            link_id=rzp_link["id"],
            case_id=case.id,
            customer_id=customer.id,
            amount=case.amount,
            currency="INR",
            description=f"Recovery Link for {case.case_id}",
            short_url=rzp_link["short_url"],
            status="created",
            expire_by=datetime.fromtimestamp(rzp_link.get("expire_by", time.time() + 86400 * 3), tz=timezone.utc)
        )
        db.add(payment_link)
        
        # Transition case state
        case.status = "ACTION_TAKEN"
        case.recommended_action = "CREATE_PAYMENT_LINK"
        db.commit()
        db.refresh(payment_link)

        return {
            "status": "SUCCESS",
            "payment_link_id": payment_link.link_id,
            "short_url": payment_link.short_url,
            "amount": payment_link.amount,
            "message": f"Razorpay Payment Link generated successfully ({payment_link.link_id})"
        }

    @staticmethod
    def execute_send_reminder(db: Session, case_id: str) -> Dict[str, Any]:
        """Simulates automated reminder dispatch via Email/SMS."""
        case = db.query(RecoveryCase).filter((RecoveryCase.id == case_id) | (RecoveryCase.case_id == case_id)).first()
        if not case:
            return {"error": "Case not found"}

        case.status = "ACTION_TAKEN"
        case.recommended_action = "SEND_REMINDER"
        db.commit()

        return {
            "status": "SUCCESS",
            "message": f"Payment reminder notification dispatched to {case.customer.email}",
            "channel": "EMAIL_SMS"
        }

    @staticmethod
    def execute_escalate(db: Session, case_id: str, reason: str = "High Risk / Manual Review") -> Dict[str, Any]:
        """Escalates case to human finance queue."""
        case = db.query(RecoveryCase).filter((RecoveryCase.id == case_id) | (RecoveryCase.case_id == case_id)).first()
        if not case:
            return {"error": "Case not found"}

        case.status = "ESCALATED"
        case.requires_human_approval = "YES"
        case.approval_status = "PENDING"
        case.approval_notes = reason
        db.commit()

        return {
            "status": "ESCALATED",
            "message": f"Case {case.case_id} routed to Human Review queue. Reason: {reason}"
        }

    @staticmethod
    def record_action_log(
        db: Session,
        case_id: str,
        action_type: str,
        confidence: float,
        reason: str,
        priority: str,
        tool_name: Optional[str] = None,
        tool_input: Optional[Dict] = None,
        tool_output: Optional[Dict] = None,
        requires_approval: bool = False,
        status: str = "EXECUTED",
        result: str = "SUCCESS"
    ) -> AgentAction:
        """Persists agent decision and tool execution into the database audit trail."""
        case = db.query(RecoveryCase).filter((RecoveryCase.id == case_id) | (RecoveryCase.case_id == case_id)).first()
        
        action = AgentAction(
            case_id=case.id if case else case_id,
            action_type=action_type,
            confidence=confidence,
            reason=reason,
            priority=priority,
            tool_name=tool_name,
            tool_input=tool_input,
            tool_output=tool_output,
            requires_human_approval=requires_approval,
            execution_status=status,
            result=result,
            created_at=datetime.now(timezone.utc)
        )
        db.add(action)
        db.commit()
        db.refresh(action)
        return action
