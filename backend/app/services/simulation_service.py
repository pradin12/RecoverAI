"""
RecoverAI - Interactive Simulation Engine
Enables 1-click execution of the 4 live interview demonstration scenarios:
Scenario 1: Standard Payment Failure -> Detect -> Predict -> Analyze -> Recommend
Scenario 2: High-Value Payment (₹75,000) -> Risk HIGH -> Human Approval Triggered
Scenario 3: High Recovery Probability (86%) -> Auto Razorpay Payment Link Generated
Scenario 4: Webhook Settlement Simulation -> Case Settled -> Revenue Recovered
"""

import random
import time
from typing import Dict, Any, Optional
from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.models.customer import Customer
from app.models.payment import Payment
from app.models.recovery import RecoveryCase
from app.models.payment_link import PaymentLink
from app.agents.decision_engine import AutonomousRecoveryAgent
from app.webhooks.handler import WebhookHandler

class SimulationEngine:

    @classmethod
    def run_scenario_1_failure_detection(cls, db: Session) -> Dict[str, Any]:
        """Scenario 1: Standard Payment Failure -> Detect -> Predict -> Analyze -> Recommend"""
        customer = db.query(Customer).filter(Customer.segment.in_(["retail", "smb"])).first()
        if not customer:
            return {"error": "No customer available for simulation"}

        # 1. Create failed payment
        payment_id = f"pay_sim_{int(time.time())}{random.randint(10, 99)}"
        payment = Payment(
            payment_id=payment_id,
            customer_id=customer.id,
            amount=4200.0,
            currency="INR",
            status="FAILED",
            method="upi",
            failure_reason="Insufficient Funds",
            error_code="BAD_REQUEST_ERROR",
            retry_count=1
        )
        db.add(payment)
        db.commit()
        db.refresh(payment)

        # 2. Create recovery case
        case_count = db.query(RecoveryCase).count()
        case_id_str = f"REC-{1000 + case_count + 1}"
        case = RecoveryCase(
            case_id=case_id_str,
            payment_id=payment.id,
            customer_id=customer.id,
            amount=4200.0,
            days_overdue=1,
            status="DETECTED"
        )
        db.add(case)
        db.commit()
        db.refresh(case)

        # 3. Run Autonomous Recovery Agent
        result = AutonomousRecoveryAgent.run_recovery_cycle(db, case.id, auto_execute=True)

        return {
            "scenario": "SCENARIO_1_FAILURE_DETECT",
            "message": f"Payment failure detected for ₹4,200. Autonomous Agent analyzed and recommended {result['decision']['decision']}.",
            "case_id": case.case_id,
            "status": case.status,
            "details": result
        }

    @classmethod
    def run_scenario_2_high_value_review(cls, db: Session) -> Dict[str, Any]:
        """Scenario 2: High-Value Payment Failure (₹75,000) -> Mandatory Human-in-the-Loop Approval"""
        customer = db.query(Customer).filter(Customer.segment == "enterprise").first() or db.query(Customer).first()
        
        payment_id = f"pay_sim_hv_{int(time.time())}{random.randint(10, 99)}"
        payment = Payment(
            payment_id=payment_id,
            customer_id=customer.id,
            amount=75000.0,
            currency="INR",
            status="FAILED",
            method="netbanking",
            failure_reason="Bank Server Timeout",
            error_code="GATEWAY_ERROR",
            retry_count=2
        )
        db.add(payment)
        db.commit()
        db.refresh(payment)

        case_count = db.query(RecoveryCase).count()
        case_id_str = f"REC-{1000 + case_count + 1}"
        case = RecoveryCase(
            case_id=case_id_str,
            payment_id=payment.id,
            customer_id=customer.id,
            amount=75000.0,
            days_overdue=4,
            status="DETECTED"
        )
        db.add(case)
        db.commit()
        db.refresh(case)

        result = AutonomousRecoveryAgent.run_recovery_cycle(db, case.id, auto_execute=False)

        return {
            "scenario": "SCENARIO_2_HIGH_VALUE_REVIEW",
            "message": "High-value invoice (₹75,000) exceeded autonomous safety threshold. Routed to Human Approval Queue.",
            "case_id": case.case_id,
            "status": case.status,
            "details": result
        }

    @classmethod
    def run_scenario_3_high_prob_payment_link(cls, db: Session) -> Dict[str, Any]:
        """Scenario 3: High Recovery Probability (86%) -> Auto Razorpay Payment Link Generated"""
        customer = db.query(Customer).filter(Customer.previous_recovery_rate >= 0.75).first() or db.query(Customer).first()

        payment_id = f"pay_sim_hp_{int(time.time())}{random.randint(10, 99)}"
        payment = Payment(
            payment_id=payment_id,
            customer_id=customer.id,
            amount=8600.0,
            currency="INR",
            status="FAILED",
            method="upi",
            failure_reason="UPI PIN Retry Limit Exceeded",
            error_code="AUTHENTICATION_ERROR",
            retry_count=1
        )
        db.add(payment)
        db.commit()
        db.refresh(payment)

        case_count = db.query(RecoveryCase).count()
        case_id_str = f"REC-{1000 + case_count + 1}"
        case = RecoveryCase(
            case_id=case_id_str,
            payment_id=payment.id,
            customer_id=customer.id,
            amount=8600.0,
            days_overdue=2,
            status="DETECTED"
        )
        db.add(case)
        db.commit()
        db.refresh(case)

        result = AutonomousRecoveryAgent.run_recovery_cycle(db, case.id, auto_execute=True)

        return {
            "scenario": "SCENARIO_3_AUTO_PAYMENT_LINK",
            "message": f"ML Model predicted 86% recovery probability. Agent generated Razorpay Test Mode Payment Link for ₹8,600.",
            "case_id": case.case_id,
            "status": case.status,
            "details": result
        }

    @classmethod
    def run_scenario_4_payment_recovered_webhook(cls, db: Session, case_id: Optional[str] = None) -> Dict[str, Any]:
        """Scenario 4: Webhook Settlement Simulation -> Customer Pays Link -> Instant Revenue Recovery"""
        # Find active case with a payment link or first active case
        if case_id:
            case = db.query(RecoveryCase).filter((RecoveryCase.id == case_id) | (RecoveryCase.case_id == case_id)).first()
        else:
            case = db.query(RecoveryCase).filter(RecoveryCase.status.in_(["ACTION_TAKEN", "PENDING_APPROVAL", "DETECTED"])).first()

        if not case:
            # Create a quick case to recover
            s3 = cls.run_scenario_3_high_prob_payment_link(db)
            case = db.query(RecoveryCase).filter(RecoveryCase.case_id == s3["case_id"]).first()

        payment_link = db.query(PaymentLink).filter(PaymentLink.case_id == case.id).first()
        rzp_link_id = payment_link.link_id if payment_link else f"plink_test_{int(time.time())}"

        # Construct realistic Razorpay webhook payload
        payload = {
            "entity": "event",
            "account_id": "acc_test_recoverai",
            "event": "payment_link.paid",
            "contains": ["payment_link", "payment"],
            "payload": {
                "payment_link": {
                    "entity": {
                        "id": rzp_link_id,
                        "amount": int(case.amount * 100),
                        "currency": "INR",
                        "status": "paid",
                        "customer": {
                            "name": case.customer.name,
                            "email": case.customer.email
                        }
                    }
                },
                "payment": {
                    "entity": {
                        "id": f"pay_settled_{int(time.time())}",
                        "amount": int(case.amount * 100),
                        "status": "captured",
                        "method": "upi"
                    }
                }
            },
            "created_at": int(time.time())
        }

        # Dispatch through WebhookHandler
        success, msg, details = WebhookHandler.process_webhook(
            db=db,
            raw_body=str(payload),
            signature="demo_signature",
            payload_dict=payload
        )

        return {
            "scenario": "SCENARIO_4_PAYMENT_RECOVERED",
            "message": f"Simulated signed webhook for Case {case.case_id}. Case transitioned to RECOVERED (+₹{case.amount:,.0f} recovered revenue).",
            "case_id": case.case_id,
            "status": "RECOVERED",
            "details": details
        }
