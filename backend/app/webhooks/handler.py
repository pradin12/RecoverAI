"""
RecoverAI - Signed Webhook Handler & Event Dispatcher
Handles Razorpay webhook payloads with HMAC-SHA256 signature verification,
strict idempotency guarding, and automated recovery event dispatch.
"""

from typing import Dict, Any, Tuple
from datetime import datetime, timezone
import json
from sqlalchemy.orm import Session

from app.models.webhook_event import WebhookEvent
from app.models.recovery import RecoveryCase
from app.models.payment import Payment
from app.models.payment_link import PaymentLink
from app.models.customer import Customer
from app.models.order import Order
from app.payments.razorpay_client import razorpay_client
from app.services.audit_service import log_audit_event
from app.agents.decision_engine import AutonomousRecoveryAgent

class WebhookHandler:

    @classmethod
    def process_webhook(
        cls,
        db: Session,
        raw_body: str,
        signature: str,
        payload_dict: Dict[str, Any]
    ) -> Tuple[bool, str, Dict[str, Any]]:
        """
        Validates, deduplicates, and processes an incoming Razorpay webhook.
        """
        # 1. Signature Verification
        is_valid_sig = razorpay_client.verify_webhook_signature(raw_body, signature)
        if not is_valid_sig:
            return False, "Invalid HMAC Webhook Signature", {}

        # 2. Extract Event Metadata
        event_type = payload_dict.get("event", "unknown")
        # Extract event ID or generate deterministic hash
        event_id = payload_dict.get("id") or f"evt_{hash(raw_body)}"
        
        # 3. Idempotency Check
        existing_event = db.query(WebhookEvent).filter(WebhookEvent.event_id == event_id).first()
        if existing_event:
            return True, "Duplicate webhook event ignored (idempotent)", {"event_id": event_id, "status": "DUPLICATE_IGNORED"}

        # Record incoming event in WebhookEvent table
        webhook_record = WebhookEvent(
            event_id=event_id,
            event_type=event_type,
            payload=payload_dict,
            signature_verified=True,
            processed=False,
            status="RECEIVED",
            received_at=datetime.now(timezone.utc)
        )
        db.add(webhook_record)
        db.commit()
        db.refresh(webhook_record)

        # 4. Dispatch Event Handling
        action_summary = "NO_ACTION"
        try:
            if event_type == "payment.failed":
                action_summary = cls._handle_payment_failed(db, payload_dict)
            elif event_type in ["payment.captured", "payment_link.paid", "order.paid"]:
                action_summary = cls._handle_payment_recovered(db, payload_dict, event_type)
            elif event_type in ["payment_link.cancelled", "payment_link.expired"]:
                action_summary = cls._handle_link_state_change(db, payload_dict, event_type)
            else:
                action_summary = f"Unhandled event type: {event_type}"

            webhook_record.processed = True
            webhook_record.status = "PROCESSED"
            webhook_record.processed_at = datetime.now(timezone.utc)
            db.commit()

            log_audit_event(
                db=db,
                actor="WEBHOOK_DISPATCHER",
                action=f"WEBHOOK_{event_type.upper()}",
                entity_type="WebhookEvent",
                entity_id=event_id,
                new_value={"action_taken": action_summary}
            )

            return True, f"Webhook processed: {action_summary}", {"event_id": event_id, "action": action_summary}

        except Exception as e:
            webhook_record.processed = False
            webhook_record.status = "FAILED"
            webhook_record.error = str(e)
            db.commit()
            return False, f"Webhook processing error: {str(e)}", {"event_id": event_id, "error": str(e)}

    @classmethod
    def _handle_payment_failed(cls, db: Session, payload: Dict[str, Any]) -> str:
        """Handles payment.failed event by creating/updating recovery case."""
        payment_entity = payload.get("payload", {}).get("payment", {}).get("entity", {})
        rzp_payment_id = payment_entity.get("id", f"pay_test_{int(datetime.now().timestamp())}")
        amount = float(payment_entity.get("amount", 500000)) / 100.0  # Convert paise to INR
        
        # Locate or link payment
        payment = db.query(Payment).filter(Payment.payment_id == rzp_payment_id).first()
        if not payment:
            # Locate first customer as fallback or match via email
            cust_email = payment_entity.get("email")
            customer = db.query(Customer).filter(Customer.email == cust_email).first() if cust_email else None
            if not customer:
                customer = db.query(Customer).first()
            
            payment = Payment(
                payment_id=rzp_payment_id,
                customer_id=customer.id if customer else "cust_default",
                amount=amount,
                currency=payment_entity.get("currency", "INR"),
                status="FAILED",
                method=payment_entity.get("method", "upi"),
                failure_reason=payment_entity.get("error_description", "Bank Declined / Insufficient Funds"),
                error_code=payment_entity.get("error_code", "BAD_REQUEST_ERROR"),
                retry_count=1
            )
            db.add(payment)
            db.commit()
            db.refresh(payment)

        # Create Recovery Case if none exists
        if not payment.recovery_case:
            case_count = db.query(RecoveryCase).count()
            case_id = f"REC-{1000 + case_count + 1}"
            
            case = RecoveryCase(
                case_id=case_id,
                payment_id=payment.id,
                customer_id=payment.customer_id,
                amount=payment.amount,
                days_overdue=1,
                status="DETECTED",
                recommended_action="CREATE_PAYMENT_LINK"
            )
            db.add(case)
            db.commit()
            db.refresh(case)

            # Auto-run recovery agent
            AutonomousRecoveryAgent.run_recovery_cycle(db, case.id)
            return f"Created Recovery Case {case_id} and ran AI Agent"

        return f"Payment {rzp_payment_id} failure recorded"

    @classmethod
    def _handle_payment_recovered(cls, db: Session, payload: Dict[str, Any], event_type: str) -> str:
        """Handles payment.captured or payment_link.paid by settling the recovery case."""
        link_entity = payload.get("payload", {}).get("payment_link", {}).get("entity", {})
        rzp_link_id = link_entity.get("id")
        
        payment_entity = payload.get("payload", {}).get("payment", {}).get("entity", {})
        rzp_payment_id = payment_entity.get("id")

        target_case = None

        # Case 1: Match by Payment Link
        if rzp_link_id:
            link = db.query(PaymentLink).filter(PaymentLink.link_id == rzp_link_id).first()
            if link:
                link.status = "paid"
                link.paid_at = datetime.now(timezone.utc)
                target_case = link.recovery_case
        
        # Case 2: Match by Payment ID
        if not target_case and rzp_payment_id:
            payment = db.query(Payment).filter(Payment.payment_id == rzp_payment_id).first()
            if payment and payment.recovery_case:
                target_case = payment.recovery_case
                payment.status = "SUCCESS"

        if target_case:
            target_case.status = "RECOVERED"
            target_case.updated_at = datetime.now(timezone.utc)
            
            # Update customer statistics
            customer = target_case.customer
            if customer:
                customer.recovered_payments = (customer.recovered_payments or 0) + 1
                customer.successful_payments = (customer.successful_payments or 0) + 1
                customer.clv = (customer.clv or 0) + target_case.amount
                total_fails = max(1, customer.failed_payments)
                customer.previous_recovery_rate = round(customer.recovered_payments / total_fails, 2)
            
            db.commit()
            return f"Settled Recovery Case {target_case.case_id} (₹{target_case.amount:,.0f} recovered)"

        return f"Payment success recorded for event {event_type}"

    @classmethod
    def _handle_link_state_change(cls, db: Session, payload: Dict[str, Any], event_type: str) -> str:
        link_entity = payload.get("payload", {}).get("payment_link", {}).get("entity", {})
        rzp_link_id = link_entity.get("id")
        if rzp_link_id:
            link = db.query(PaymentLink).filter(PaymentLink.link_id == rzp_link_id).first()
            if link:
                link.status = "cancelled" if "cancelled" in event_type else "expired"
                db.commit()
                return f"Payment Link {rzp_link_id} marked as {link.status}"
        return "Link status updated"
