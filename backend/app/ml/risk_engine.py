"""
RecoverAI - Risk Scoring Engine
Calculates multidimensional customer payment risk (0-100) and categorizes severity:
0–30: LOW
31–60: MEDIUM
61–80: HIGH
81–100: CRITICAL
"""

from typing import Dict, Any, List, Tuple
import numpy as np

def calculate_risk_score(
    transaction_amount: float,
    average_transaction_amount: float,
    days_overdue: int,
    failed_transactions: int,
    successful_transactions: int,
    previous_recovery_rate: float,
    retry_count: int
) -> Tuple[float, str, List[Dict[str, Any]]]:
    """
    Computes a risk score between 0.0 and 100.0 along with diagnostic risk factors.
    """
    score = 20.0  # Base healthy baseline
    risk_factors = []

    # 1. Past Failure Ratio Impact
    total_tx = max(1, successful_transactions + failed_transactions)
    failure_ratio = failed_transactions / total_tx
    if failure_ratio > 0.35:
        penalty = min(25.0, (failure_ratio - 0.35) * 60.0)
        score += penalty
        risk_factors.append({
            "factor": "High Failure History",
            "score_impact": f"+{round(penalty, 1)}",
            "description": f"Customer has a {int(failure_ratio * 100)}% lifetime payment failure rate."
        })

    # 2. Overdue Aging Impact
    if days_overdue > 3:
        penalty = min(30.0, (days_overdue - 3) * 2.5)
        score += penalty
        risk_factors.append({
            "factor": "Aging Overdue Debt",
            "score_impact": f"+{round(penalty, 1)}",
            "description": f"Payment is {days_overdue} days past due."
        })

    # 3. Transaction Amount Deviation Impact
    avg_amt = max(100.0, average_transaction_amount)
    deviation = transaction_amount / avg_amt
    if deviation > 1.8:
        penalty = min(20.0, (deviation - 1.8) * 10.0)
        score += penalty
        risk_factors.append({
            "factor": "Large Amount Spike",
            "score_impact": f"+{round(penalty, 1)}",
            "description": f"Current amount is {round(deviation, 1)}x larger than customer's average transaction."
        })

    # 4. Retry Exhaustion Impact
    if retry_count >= 2:
        penalty = min(15.0, retry_count * 5.0)
        score += penalty
        risk_factors.append({
            "factor": "Repeated Attempt Failures",
            "score_impact": f"+{round(penalty, 1)}",
            "description": f"Payment gateway already experienced {retry_count} failed retries."
        })

    # 5. Low Past Recovery Rate Impact
    if previous_recovery_rate < 0.40:
        penalty = (0.40 - previous_recovery_rate) * 25.0
        score += penalty
        risk_factors.append({
            "factor": "Poor Past Recovery Likelihood",
            "score_impact": f"+{round(penalty, 1)}",
            "description": f"Historical recovery success rate is only {int(previous_recovery_rate * 100)}%."
        })
    elif previous_recovery_rate > 0.80 and failure_ratio < 0.15:
        # Credit for good history
        discount = 12.0
        score -= discount
        risk_factors.append({
            "factor": "Reliable Recovery History",
            "score_impact": f"-{round(discount, 1)}",
            "description": f"Customer historically resolved {int(previous_recovery_rate * 100)}% of past payment glitches."
        })

    # Bound score between 5.0 and 98.0
    score = float(np.clip(score, 5.0, 98.0))
    score = round(score, 1)

    if score <= 30.0:
        category = "LOW"
    elif score <= 60.0:
        category = "MEDIUM"
    elif score <= 80.0:
        category = "HIGH"
    else:
        category = "CRITICAL"

    return score, category, risk_factors
