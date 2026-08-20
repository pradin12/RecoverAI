"""
RecoverAI - Inference and Prediction Engine
Provides batch and single-record recovery prediction, probability calculation,
expected recovery computation, and feature contribution analysis.
"""

import os
import json
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any, List, Union

from preprocessing import prepare_features, NUMERICAL_FEATURES, CATEGORICAL_FEATURES

MODEL_PATH = "ml/models/recovery_model.joblib"
METADATA_PATH = "ml/models/model_metadata.json"

_cached_model = None
_cached_metadata = None

def get_model():
    global _cached_model
    if _cached_model is None:
        if os.path.exists(MODEL_PATH):
            _cached_model = joblib.load(MODEL_PATH)
        else:
            # Fallback path if invoked from backend/
            alt_path = os.path.join(os.path.dirname(__file__), "models", "recovery_model.joblib")
            if os.path.exists(alt_path):
                _cached_model = joblib.load(alt_path)
    return _cached_model

def get_metadata() -> Dict[str, Any]:
    global _cached_metadata
    if _cached_metadata is None:
        path = METADATA_PATH
        if not os.path.exists(path):
            path = os.path.join(os.path.dirname(__file__), "models", "model_metadata.json")
        if os.path.exists(path):
            with open(path, "r") as f:
                _cached_metadata = json.load(f)
        else:
            _cached_metadata = {}
    return _cached_metadata

def fallback_heuristic_predict(data: Dict[str, Any]) -> float:
    """Heuristic fallback probability calculation when model is not loaded."""
    recovery_rate = float(data.get("previous_recovery_rate", 0.6))
    success_tx = float(data.get("successful_transactions", 5))
    failed_tx = float(data.get("failed_transactions", 1))
    total_tx = max(1.0, success_tx + failed_tx)
    success_ratio = success_tx / total_tx
    days_overdue = float(data.get("days_overdue", 3))
    amount = float(data.get("transaction_amount", 5000))
    retries = float(data.get("retry_count", 0))

    base_score = 0.50 + (recovery_rate - 0.5) * 0.4 + (success_ratio - 0.5) * 0.3
    penalty = (days_overdue * 0.015) + (retries * 0.05) + min(0.15, amount / 200000.0)
    prob = np.clip(base_score - penalty + 0.15, 0.05, 0.98)
    return float(np.round(prob, 4))

def predict_recovery(data: Union[Dict[str, Any], pd.DataFrame]) -> Dict[str, Any]:
    """
    Predicts payment recovery probability for a single transaction context or DataFrame.
    Returns:
        {
            "recovery_probability": float (0.0 - 1.0),
            "expected_recovery_amount": float,
            "recommended_priority": "HIGH" | "MEDIUM" | "LOW",
            "feature_contributions": List[Dict],
            "model_version": str
        }
    """
    if isinstance(data, dict):
        df = pd.DataFrame([data])
    else:
        df = data.copy()

    df = prepare_features(df)
    model = get_model()

    if model is not None:
        X = df[NUMERICAL_FEATURES + CATEGORICAL_FEATURES]
        prob = float(model.predict_proba(X)[0, 1])
    else:
        prob = fallback_heuristic_predict(df.iloc[0].to_dict())

    prob = round(prob, 4)
    amount = float(df.iloc[0].get("transaction_amount", 0.0))
    expected_amount = round(prob * amount, 2)

    # Priority determination
    if prob >= 0.70 and amount >= 3000:
        priority = "HIGH"
    elif prob >= 0.40:
        priority = "MEDIUM"
    else:
        priority = "LOW"

    # Feature explanations / contributions
    contributions = []
    prev_rec = float(df.iloc[0].get("previous_recovery_rate", 0))
    days_od = float(df.iloc[0].get("days_overdue", 0))
    retries = int(df.iloc[0].get("retry_count", 0))
    succ_tx = int(df.iloc[0].get("successful_transactions", 0))
    fail_tx = int(df.iloc[0].get("failed_transactions", 0))
    tot_tx = max(1, succ_tx + fail_tx)

    contributions.append({
        "factor": "Historical Recovery Rate",
        "value": f"{int(prev_rec * 100)}%",
        "impact": "POSITIVE" if prev_rec >= 0.5 else "NEGATIVE",
        "description": f"Customer historically recovered {int(prev_rec * 100)}% of past failed payments."
    })
    contributions.append({
        "factor": "Payment Track Record",
        "value": f"{succ_tx}/{tot_tx} Successful",
        "impact": "POSITIVE" if succ_tx / tot_tx >= 0.75 else "NEGATIVE",
        "description": f"Successfully completed {succ_tx} out of {tot_tx} lifetime transactions."
    })
    contributions.append({
        "factor": "Overdue Duration",
        "value": f"{int(days_od)} days",
        "impact": "POSITIVE" if days_od <= 5 else "NEGATIVE",
        "description": f"Invoice is {int(days_od)} days overdue (fresh failures have higher recovery velocity)."
    })
    if retries > 1:
        contributions.append({
            "factor": "Retry Exhaustion",
            "value": f"{retries} attempts",
            "impact": "NEGATIVE",
            "description": f"Payment already attempted {retries} times."
        })

    return {
        "recovery_probability": prob,
        "expected_recovery_amount": expected_amount,
        "recommended_priority": priority,
        "feature_contributions": contributions,
        "model_version": "RandomForest-v1.0" if model else "Heuristic-v1.0"
    }

if __name__ == "__main__":
    sample = {
        'customer_age_days': 240,
        'customer_segment': 'smb',
        'previous_transactions': 10,
        'successful_transactions': 9,
        'failed_transactions': 1,
        'previous_recovery_rate': 0.85,
        'transaction_amount': 8600.0,
        'average_transaction_amount': 7200.0,
        'days_overdue': 4,
        'invoice_age': 6,
        'retry_count': 1,
        'payment_method': 'upi',
        'previous_payment_delay': 2,
        'recent_activity': 3
    }
    result = predict_recovery(sample)
    print(f"Prediction Result:\n{json.dumps(result, indent=2)}")
