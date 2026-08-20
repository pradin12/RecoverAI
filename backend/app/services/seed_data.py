"""
RecoverAI - Comprehensive Database Seed Service
Populates 100+ realistic fintech customers, 500+ transactions, 100+ failed payments,
recovery cases, payment links, agent actions, webhook events, and audit logs.
"""

import random
import time
from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.customer import Customer
from app.models.order import Order
from app.models.payment import Payment
from app.models.recovery import RecoveryCase
from app.models.payment_link import PaymentLink
from app.models.agent_action import AgentAction
from app.models.webhook_event import WebhookEvent
from app.models.audit_log import AuditLog
from app.models.settings import SystemSetting
from app.core.security import get_password_hash
from app.ml.inference_service import run_recovery_prediction
from app.ml.risk_engine import calculate_risk_score
from app.ml.explanation_engine import generate_ai_explanation

INDIAN_COMPANY_NAMES = [
    "TechNova Solutions", "Bharat Logistics Pvt Ltd", "Zenith Cloud Services",
    "PayPulse India", "KiranaKart Retail", "InfiniTech Media", "Apex SaaS Labs",
    "Sutra Healthtech", "Vyapar Finserve", "QuickKart Express", "BlueSky Aviation B2B",
    "Chakra Payments", "Kisan AgriTech", "Swadeshi E-Commerce", "Nexus Dynamics",
    "Optima Logistics", "Vajra Cybersecurity", "Trident Hospitality", "Surya Green Energy",
    "Aura Digital Marketing", "Kavach InsurTech", "Drona Edutech", "Gati Rail Freight",
    "Indus Health Systems", "Falcon Logistics", "Astra Cloud Infra", "Sahaj Commerce",
    "Urban Clap Delivery", "Kuber Wealth", "Prism Interactive"
]

FIRST_NAMES = ["Aarav", "Aditi", "Rohan", "Priya", "Vikram", "Sneha", "Ananya", "Rahul", "Kavita", "Siddharth", "Neha", "Arjun", "Pooja", "Varun", "Ritu", "Deepak", "Shreya", "Manish", "Meera", "Kunal", "Tanvi", "Naveen", "Swati", "Gaurav", "Ishaan", "Divya", "Akash", "Tara", "Harsh", "Simran"]
LAST_NAMES = ["Sharma", "Patel", "Verma", "Gupta", "Mehta", "Iyer", "Nair", "Reddy", "Chauhan", "Rao", "Joshi", "Singhania", "Deshmukh", "Agarwal", "Bansal", "Malhotra", "Kapoor", "Bhatia", "Saxena", "Choudhury"]

FAILURE_REASONS = [
    ("Insufficient Funds", "BAD_REQUEST_ERROR"),
    ("Bank Declined", "GATEWAY_ERROR"),
    ("Technical Failure", "GATEWAY_TIMEOUT"),
    ("Authentication Failure", "AUTHENTICATION_ERROR"),
    ("Timeout", "NETWORK_TIMEOUT"),
    ("UPI PIN Expired", "AUTHENTICATION_ERROR"),
    ("Card Limit Exceeded", "LIMIT_EXCEEDED")
]

def seed_database(db: Session, force: bool = False):
    """Populates initial database if empty or forced."""
    if not force and db.query(User).count() > 0:
        print("Database already contains seed data. Skipping...")
        return

    print("Seeding RecoverAI database with rich fintech dataset...")

    # 1. Seed Users (RBAC)
    admin_user = User(
        email="admin@recoverai.fintech",
        hashed_password=get_password_hash("RecoverAI@2026"),
        full_name="Alex Mercer (Admin)",
        role="ADMIN",
        is_active=True
    )
    demo_user = User(
        email="demo@recoverai.io",
        hashed_password=get_password_hash("demo123"),
        full_name="Demo Executive",
        role="ADMIN",
        is_active=True
    )
    finance_user = User(
        email="finance@recoverai.fintech",
        hashed_password=get_password_hash("Finance@2026"),
        full_name="Priya Nair (Finance Head)",
        role="FINANCE_MANAGER",
        is_active=True
    )
    analyst_user = User(
        email="analyst@recoverai.fintech",
        hashed_password=get_password_hash("Analyst@2026"),
        full_name="Rohan Sharma (Recovery Analyst)",
        role="ANALYST",
        is_active=True
    )
    db.add_all([admin_user, demo_user, finance_user, analyst_user])
    db.commit()

    # 2. Seed 110 Customers
    customers = []
    segments = ["retail", "smb", "mid_market", "enterprise"]
    
    for i in range(1, 111):
        if i <= 30:
            name = INDIAN_COMPANY_NAMES[i - 1]
            segment = random.choice(["smb", "mid_market", "enterprise"])
        else:
            name = f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"
            segment = random.choice(segments)

        cust_id = f"cust_{1000 + i}"
        email_clean = name.lower().replace(" ", ".").replace("..", ".").replace("pvt.ltd", "").replace("&", "")[:20]
        email = f"{email_clean}_{i}@business.in"
        phone = f"+9198{random.randint(10000000, 99999999)}"

        total_tx = random.randint(3, 45)
        success_ratio = random.uniform(0.65, 0.95)
        succ_tx = int(total_tx * success_ratio)
        fail_tx = total_tx - succ_tx
        rec_tx = int(fail_tx * random.uniform(0.5, 0.9))

        avg_amount = {
            "retail": random.uniform(1500, 4500),
            "smb": random.uniform(8000, 22000),
            "mid_market": random.uniform(35000, 75000),
            "enterprise": random.uniform(80000, 180000)
        }[segment]

        clv = round(succ_tx * avg_amount, 2)
        rec_rate = round(rec_tx / max(1, fail_tx), 2)
        risk_score = round(random.uniform(15.0, 55.0), 1)

        customer = Customer(
            customer_id=cust_id,
            name=name,
            email=email,
            phone=phone,
            segment=segment,
            clv=clv,
            total_payments=total_tx,
            successful_payments=succ_tx,
            failed_payments=fail_tx,
            recovered_payments=rec_tx,
            previous_recovery_rate=rec_rate,
            average_payment_delay_days=round(random.uniform(1.0, 5.0), 1),
            average_transaction_amount=round(avg_amount, 2),
            risk_score=risk_score,
            risk_category="LOW" if risk_score <= 30 else "MEDIUM" if risk_score <= 60 else "HIGH",
            created_at=datetime.now(timezone.utc) - timedelta(days=random.randint(30, 450))
        )
        customers.append(customer)
        db.add(customer)
    
    db.commit()

    # 3. Seed 550 Transactions & Payments
    all_payments = []
    payment_methods = ["upi", "card", "netbanking", "emi", "wallet"]
    created_cases = []

    for i in range(1, 551):
        customer = random.choice(customers)
        # Determine status: 72% SUCCESS, 22% FAILED, 4% PENDING, 2% REFUNDED
        roll = random.random()
        if roll < 0.72:
            status = "SUCCESS"
            fail_reason, err_code = None, None
            retry_count = 0
        elif roll < 0.94:
            status = "FAILED"
            fail_reason, err_code = random.choice(FAILURE_REASONS)
            retry_count = random.choice([1, 2, 3])
        elif roll < 0.98:
            status = "PENDING"
            fail_reason, err_code = None, None
            retry_count = 0
        else:
            status = "REFUNDED"
            fail_reason, err_code = None, None
            retry_count = 0

        # Amount varies realistically around customer average
        amount = round(customer.average_transaction_amount * random.uniform(0.8, 1.3), 2)
        if random.random() < 0.05:  # occasional high-value spike
            amount = round(customer.average_transaction_amount * 2.5, 2)

        created_days_ago = random.randint(1, 90)
        tx_time = datetime.now(timezone.utc) - timedelta(days=created_days_ago, hours=random.randint(0, 23))

        payment_id = f"pay_rz_{100000 + i}"
        payment = Payment(
            payment_id=payment_id,
            customer_id=customer.id,
            amount=amount,
            currency="INR",
            status=status,
            method=random.choice(payment_methods),
            failure_reason=fail_reason,
            error_code=err_code,
            retry_count=retry_count,
            created_at=tx_time
        )
        db.add(payment)
        all_payments.append((payment, customer, status, fail_reason))

    db.commit()

    # 4. Seed Recovery Cases for Failed Payments (100+ cases)
    case_idx = 1000
    for payment, customer, status, fail_reason in all_payments:
        if status == "FAILED":
            case_idx += 1
            case_id = f"REC-{case_idx}"
            days_overdue = min(30, max(1, (datetime.now(timezone.utc) - payment.created_at.replace(tzinfo=timezone.utc)).days))

            # Run ML prediction & risk score
            pred = run_recovery_prediction(
                customer_age_days=180,
                customer_segment=customer.segment,
                previous_transactions=customer.total_payments,
                successful_transactions=customer.successful_payments,
                failed_transactions=customer.failed_payments,
                previous_recovery_rate=customer.previous_recovery_rate,
                transaction_amount=payment.amount,
                average_transaction_amount=customer.average_transaction_amount,
                days_overdue=days_overdue,
                retry_count=payment.retry_count,
                payment_method=payment.method
            )

            risk_score, risk_cat, _ = calculate_risk_score(
                transaction_amount=payment.amount,
                average_transaction_amount=customer.average_transaction_amount,
                days_overdue=days_overdue,
                failed_transactions=customer.failed_payments,
                successful_transactions=customer.successful_payments,
                previous_recovery_rate=customer.previous_recovery_rate,
                retry_count=payment.retry_count
            )

            # Determine case lifecycle state
            # 45% RECOVERED, 30% ACTION_TAKEN, 15% PENDING_APPROVAL, 10% DETECTED
            state_roll = random.random()
            if state_roll < 0.45:
                case_status = "RECOVERED"
                action = "CREATE_PAYMENT_LINK"
            elif state_roll < 0.75:
                case_status = "ACTION_TAKEN"
                action = "CREATE_PAYMENT_LINK" if pred["recovery_probability"] >= 0.6 else "SEND_REMINDER"
            elif state_roll < 0.90:
                case_status = "PENDING_APPROVAL" if payment.amount > 30000 else "ESCALATED"
                action = "CREATE_PAYMENT_LINK" if case_status == "PENDING_APPROVAL" else "ESCALATE_TO_HUMAN"
            else:
                case_status = "DETECTED"
                action = "CREATE_PAYMENT_LINK"

            explanation = generate_ai_explanation(
                customer_name=customer.name,
                amount=payment.amount,
                recovery_probability=pred["recovery_probability"],
                risk_score=risk_score,
                days_overdue=days_overdue,
                successful_tx=customer.successful_payments,
                failed_tx=customer.failed_payments,
                average_tx=customer.average_transaction_amount,
                previous_recovery_rate=customer.previous_recovery_rate,
                retry_count=payment.retry_count,
                recommended_action=action
            )

            rec_case = RecoveryCase(
                case_id=case_id,
                payment_id=payment.id,
                customer_id=customer.id,
                amount=payment.amount,
                currency="INR",
                days_overdue=days_overdue,
                status=case_status,
                recovery_probability=pred["recovery_probability"],
                risk_score=risk_score,
                expected_recovery_amount=pred["expected_recovery_amount"],
                recommended_priority=pred["recommended_priority"],
                recommended_action=action,
                ai_reasoning=explanation["summary"],
                ai_explanation=explanation,
                requires_human_approval="YES" if (payment.amount > 50000 or case_status == "PENDING_APPROVAL") else "NO",
                approval_status="APPROVED" if case_status in ["RECOVERED", "ACTION_TAKEN"] else "PENDING" if case_status == "PENDING_APPROVAL" else "NONE",
                created_at=payment.created_at
            )
            db.add(rec_case)
            created_cases.append((rec_case, payment, customer, case_status, action))

    db.commit()

    # 5. Seed Payment Links and Agent Actions
    for rec_case, payment, customer, case_status, action in created_cases:
        if case_status in ["RECOVERED", "ACTION_TAKEN"]:
            rand_suffix = ''.join(random.choices("abcdef0123456789", k=6))
            plink = PaymentLink(
                link_id=f"plink_rz_{rand_suffix}",
                case_id=rec_case.id,
                customer_id=customer.id,
                amount=rec_case.amount,
                currency="INR",
                description=f"Invoice Recovery for Case {rec_case.case_id}",
                short_url=f"https://rzp.io/i/rec_{rand_suffix}",
                status="paid" if case_status == "RECOVERED" else "created",
                paid_at=rec_case.created_at + timedelta(hours=random.randint(1, 12)) if case_status == "RECOVERED" else None,
                created_at=rec_case.created_at
            )
            db.add(plink)

            # Add Agent Action record
            agent_act = AgentAction(
                case_id=rec_case.id,
                action_type=action,
                confidence=round(random.uniform(0.85, 0.96), 2),
                reason=rec_case.ai_reasoning[:200] if rec_case.ai_reasoning else "High recovery likelihood identified.",
                priority=rec_case.recommended_priority,
                tool_name="create_payment_link" if action == "CREATE_PAYMENT_LINK" else "generate_reminder",
                tool_input={"amount": rec_case.amount, "customer": customer.name},
                tool_output={"link_id": plink.link_id, "status": "SUCCESS"},
                requires_human_approval=False,
                execution_status="EXECUTED",
                result="RECOVERED" if case_status == "RECOVERED" else "SUCCESS",
                created_at=rec_case.created_at
            )
            db.add(agent_act)

    # 6. Seed Webhook Events Log
    for i in range(1, 25):
        evt_id = f"evt_rz_{200000 + i}"
        evt_type = random.choice(["payment.failed", "payment_link.paid", "payment.captured"])
        wb = WebhookEvent(
            event_id=evt_id,
            event_type=evt_type,
            payload={
                "event": evt_type,
                "id": evt_id,
                "created_at": int(time.time()) - (i * 3600)
            },
            signature_verified=True,
            processed=True,
            status="PROCESSED",
            received_at=datetime.now(timezone.utc) - timedelta(hours=i * 2),
            processed_at=datetime.now(timezone.utc) - timedelta(hours=i * 2, seconds=random.randint(1, 3))
        )
        db.add(wb)

    # 7. Seed Audit Logs
    for i in range(1, 30):
        audit = AuditLog(
            actor="SYSTEM_AGENT" if i % 2 == 0 else "finance@recoverai.fintech",
            action=random.choice(["PAYMENT_LINK_CREATED", "CASE_APPROVED", "WEBHOOK_PROCESSED", "ML_MODEL_PREDICTION", "RISK_EVALUATION"]),
            entity_type="RecoveryCase",
            entity_id=f"REC-{1000 + i}",
            new_value={"status": "ACTION_TAKEN", "step": "AUTONOMOUS_RECOVERY"},
            timestamp=datetime.now(timezone.utc) - timedelta(hours=i * 3)
        )
        db.add(audit)

    # 8. Seed Default System Settings
    default_settings = [
        ("auto_action_max_amount", "5000", "Maximum transaction amount for fully autonomous recovery without human review"),
        ("human_approval_threshold", "50000", "Transactions above this threshold strictly mandate human authorization"),
        ("agent_enabled", "true", "Global Autonomous AI Agent master toggle"),
        ("auto_actions_enabled", "true", "Allow agent to execute safe tools automatically"),
        ("max_retry_attempts", "3", "Maximum backend retry attempts before link generation"),
        ("reminder_interval_days", "2", "Interval between customer follow-up touches")
    ]
    for key, val, desc in default_settings:
        db.add(SystemSetting(key=key, value=val, description=desc))

    db.commit()
    print("Database successfully seeded with 110 customers, 550 transactions, and 100+ recovery cases!")
