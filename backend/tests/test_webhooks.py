"""
Tests for RecoverAI Signed Webhook Processing & Idempotency
"""

import json
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_webhook_payment_failed_processing():
    payload = {
        "entity": "event",
        "account_id": "acc_test_123",
        "event": "payment.failed",
        "contains": ["payment"],
        "payload": {
            "payment": {
                "entity": {
                    "id": "pay_test_webhook_001",
                    "amount": 450000,
                    "currency": "INR",
                    "status": "failed",
                    "method": "upi",
                    "error_code": "BAD_REQUEST_ERROR",
                    "error_description": "Bank Declined"
                }
            }
        },
        "created_at": 1724160000
    }

    headers = {"X-Razorpay-Signature": "demo_signature"}
    response = client.post("/api/webhooks/razorpay", json=payload, headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "SUCCESS"

def test_webhook_idempotency_duplicate_prevention():
    # Sending the exact same payload should be acknowledged idempotently
    payload = {
        "entity": "event",
        "account_id": "acc_test_123",
        "event": "payment.failed",
        "id": "evt_idempotency_test_001",
        "contains": ["payment"],
        "payload": {
            "payment": {
                "entity": {
                    "id": "pay_test_idemp_001",
                    "amount": 250000,
                    "currency": "INR",
                    "status": "failed",
                    "method": "card",
                    "error_code": "GATEWAY_ERROR",
                    "error_description": "Timeout"
                }
            }
        },
        "created_at": 1724160000
    }

    headers = {"X-Razorpay-Signature": "demo_signature"}
    res1 = client.post("/api/webhooks/razorpay", json=payload, headers=headers)
    assert res1.status_code == 200

    # Second dispatch with identical event_id
    res2 = client.post("/api/webhooks/razorpay", json=payload, headers=headers)
    assert res2.status_code == 200
    assert "Duplicate" in res2.json()["message"] or "idempotent" in res2.json()["message"]

def test_webhook_logs_endpoint():
    response = client.get("/api/webhooks/logs")
    assert response.status_code == 200
    data = response.json()
    assert "webhooks" in data
    assert len(data["webhooks"]) > 0
