"""
RecoverAI - Backend ML Inference Service
Connects database customer/transaction entities to the trained ML model.
"""

import os
import sys
from typing import Dict, Any, Tuple
import pandas as pd

# Add root / ml directory to sys.path if not present
current_dir = os.path.dirname(os.path.abspath(__file__))
project_root = os.path.abspath(os.path.join(current_dir, "..", "..", ".."))
ml_dir = os.path.join(project_root, "ml")
if ml_dir not in sys.path:
    sys.path.append(ml_dir)

try:
    from predict import predict_recovery, get_metadata
except ImportError:
    # Direct fallback if imports fail
    from ml.predict import predict_recovery, get_metadata

def run_recovery_prediction(
    customer_age_days: int,
    customer_segment: str,
    previous_transactions: int,
    successful_transactions: int,
    failed_transactions: int,
    previous_recovery_rate: float,
    transaction_amount: float,
    average_transaction_amount: float,
    days_overdue: int,
    retry_count: int,
    payment_method: str = "upi",
    previous_payment_delay: int = 2,
    recent_activity: int = 3
) -> Dict[str, Any]:
    """Prepares payload and runs inference through champion ML pipeline."""
    payload = {
        'customer_age_days': max(1, customer_age_days),
        'customer_segment': customer_segment or 'retail',
        'previous_transactions': max(1, previous_transactions),
        'successful_transactions': max(0, successful_transactions),
        'failed_transactions': max(0, failed_transactions),
        'previous_recovery_rate': min(1.0, max(0.0, previous_recovery_rate)),
        'transaction_amount': float(transaction_amount),
        'average_transaction_amount': float(max(100.0, average_transaction_amount)),
        'amount_deviation': round(float(transaction_amount) / float(max(100.0, average_transaction_amount)), 3),
        'days_overdue': max(1, days_overdue),
        'invoice_age': max(1, days_overdue + 2),
        'retry_count': max(0, retry_count),
        'payment_method': payment_method or 'upi',
        'previous_payment_delay': max(0, previous_payment_delay),
        'recent_activity': max(0, recent_activity)
    }

    prediction = predict_recovery(payload)
    return prediction
