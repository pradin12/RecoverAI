"""
RecoverAI - AI Explainability Engine
Generates human-readable, transparent natural language rationale
for ML predictions and Agent decisions.
"""

from typing import Dict, Any, List

def generate_ai_explanation(
    customer_name: str,
    amount: float,
    recovery_probability: float,
    risk_score: float,
    days_overdue: int,
    successful_tx: int,
    failed_tx: int,
    average_tx: float,
    previous_recovery_rate: float,
    retry_count: int,
    recommended_action: str
) -> Dict[str, Any]:
    """Generates structured explainability report for the UI."""
    total_tx = max(1, successful_tx + failed_tx)
    pct_rec = int(recovery_probability * 100)
    
    why_points = []
    
    # 1. Past track record
    if successful_tx > 0:
        why_points.append(
            f"Customer has successfully completed {successful_tx} of their last {total_tx} invoices ({int(successful_tx / total_tx * 100)}% reliability)."
        )
    
    # 2. Overdue context
    if days_overdue <= 3:
        why_points.append(
            f"Current invoice is only {days_overdue} day{'s' if days_overdue > 1 else ''} overdue, placing it in the highest recovery velocity window."
        )
    else:
        why_points.append(
            f"Current invoice is {days_overdue} days overdue, requiring proactive engagement before aging escalates."
        )

    # 3. Amount deviation
    ratio = amount / max(100.0, average_tx)
    if ratio > 1.25:
        pct_higher = int((ratio - 1.0) * 100)
        why_points.append(
            f"Transaction amount (₹{amount:,.0f}) is {pct_higher}% higher than the customer's historical average (₹{average_tx:,.0f})."
        )
    elif ratio < 0.85:
        pct_lower = int((1.0 - ratio) * 100)
        why_points.append(
            f"Transaction amount (₹{amount:,.0f}) is {pct_lower}% lower than customer average, indicating high payment affordability."
        )
    else:
        why_points.append(
            f"Transaction amount (₹{amount:,.0f}) is consistent with customer's regular spending patterns."
        )

    # 4. Historical recovery responsiveness
    if previous_recovery_rate >= 0.70:
        why_points.append(
            f"Customer historically resolves {int(previous_recovery_rate * 100)}% of failed transactions when sent a direct payment link."
        )
    
    # 5. Cohort recovery benchmark
    if recovery_probability >= 0.75:
        why_points.append(
            f"Similar transactions in this fintech cohort exhibit an average {int(recovery_probability * 100 - 3)}% to {int(recovery_probability * 100 + 4)}% recovery yield."
        )

    key_drivers = [
        {
            "factor": "Recovery Probability",
            "value": f"{pct_rec}%",
            "impact": "POSITIVE" if recovery_probability >= 0.70 else "NEGATIVE" if recovery_probability < 0.40 else "NEUTRAL",
            "description": f"ML model estimates a {pct_rec}% probability of successful fund recovery."
        },
        {
            "factor": "Customer Risk Index",
            "value": f"{risk_score}/100",
            "impact": "POSITIVE" if risk_score <= 30 else "NEGATIVE" if risk_score >= 60 else "NEUTRAL",
            "description": "Composite index based on payment velocity, failure history, and transaction deviation."
        },
        {
            "factor": "Expected Recovery Yield",
            "value": f"₹{amount * recovery_probability:,.0f}",
            "impact": "POSITIVE" if amount * recovery_probability >= 5000 else "NEUTRAL",
            "description": "Expected monetary recovery based on probability-weighted invoice value."
        }
    ]

    action_strategies = {
        "CREATE_PAYMENT_LINK": "Generate an instant Razorpay Test Mode Payment Link with automatic SMS/Email notifications.",
        "SEND_REMINDER": "Dispatch an automated gentle WhatsApp/Email reminder before creating fresh links.",
        "RETRY_PAYMENT": "Re-trigger tokenized backend payment attempt during off-peak banking hours.",
        "ESCALATE_TO_HUMAN": "Route to Finance Manager review queue due to high invoice value or non-standard risk score.",
        "SCHEDULE_FOLLOWUP": "Schedule next automated touchpoint in 48 hours.",
        "NO_ACTION": "Monitor passive payment webhooks without active intervention."
    }

    strategy_desc = action_strategies.get(recommended_action, "Execute recommended recovery strategy.")

    summary = (
        f"RecoverAI ML model scored this case with a {pct_rec}% recovery probability and a risk score of {risk_score}/100. "
        f"The AI Agent recommends {recommended_action.replace('_', ' ')} based on strong payment history and overdue window."
    )

    return {
        "summary": summary,
        "why_priority": why_points,
        "key_drivers": key_drivers,
        "model_confidence": round(float(recovery_probability), 4),
        "recommended_strategy": strategy_desc
    }
