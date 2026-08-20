"""
Tests for RecoverAI ML Prediction & Risk Engine
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.ml.inference_service import run_recovery_prediction
from app.ml.risk_engine import calculate_risk_score

client = TestClient(app)

def test_ml_prediction_function():
    result = run_recovery_prediction(
        customer_age_days=240,
        customer_segment="smb",
        previous_transactions=10,
        successful_transactions=9,
        failed_transactions=1,
        previous_recovery_rate=0.85,
        transaction_amount=8600.0,
        average_transaction_amount=7200.0,
        days_overdue=4,
        retry_count=1,
        payment_method="upi"
    )
    assert "recovery_probability" in result
    assert 0.0 <= result["recovery_probability"] <= 1.0
    assert result["expected_recovery_amount"] > 0
    assert result["recommended_priority"] in ["HIGH", "MEDIUM", "LOW"]
    assert len(result["feature_contributions"]) > 0

def test_risk_scoring_engine():
    # Low risk scenario
    score_low, cat_low, factors_low = calculate_risk_score(
        transaction_amount=5000.0,
        average_transaction_amount=5000.0,
        days_overdue=1,
        failed_transactions=1,
        successful_transactions=15,
        previous_recovery_rate=0.90,
        retry_count=0
    )
    assert score_low <= 35.0
    assert cat_low in ["LOW", "MEDIUM"]

    # High risk scenario
    score_high, cat_high, factors_high = calculate_risk_score(
        transaction_amount=85000.0,
        average_transaction_amount=10000.0,
        days_overdue=18,
        failed_transactions=8,
        successful_transactions=2,
        previous_recovery_rate=0.20,
        retry_count=4
    )
    assert score_high >= 60.0
    assert cat_high in ["HIGH", "CRITICAL"]

def test_ml_api_endpoint():
    payload = {
        "customer_age_days": 180,
        "customer_segment": "smb",
        "previous_transactions": 12,
        "successful_transactions": 10,
        "failed_transactions": 2,
        "previous_recovery_rate": 0.80,
        "transaction_amount": 8500.0,
        "average_transaction_amount": 7500.0,
        "days_overdue": 3,
        "retry_count": 1,
        "payment_method": "upi"
    }
    response = client.post("/api/ml/predict", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "prediction" in data
    assert "risk_evaluation" in data
