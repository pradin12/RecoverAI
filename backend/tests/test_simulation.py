"""
Tests for RecoverAI Interactive Simulation Engine
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_scenario_1_failure_detection():
    response = client.post("/api/simulation/trigger", json={"scenario": "SCENARIO_1_FAILURE_DETECT"})
    assert response.status_code == 200
    data = response.json()
    assert data["scenario"] == "SCENARIO_1_FAILURE_DETECT"
    assert data["status"] in ["DETECTED", "ACTION_TAKEN", "SUCCESS"]
    assert "details" in data

def test_scenario_2_high_value_review():
    response = client.post("/api/simulation/trigger", json={"scenario": "SCENARIO_2_HIGH_VALUE_REVIEW"})
    assert response.status_code == 200
    data = response.json()
    assert data["scenario"] == "SCENARIO_2_HIGH_VALUE_REVIEW"
    assert data["status"] in ["PENDING_APPROVAL", "ESCALATED"]

def test_scenario_3_auto_payment_link():
    response = client.post("/api/simulation/trigger", json={"scenario": "SCENARIO_3_AUTO_PAYMENT_LINK"})
    assert response.status_code == 200
    data = response.json()
    assert data["scenario"] == "SCENARIO_3_AUTO_PAYMENT_LINK"
    assert "details" in data

def test_scenario_4_payment_recovered():
    response = client.post("/api/simulation/trigger", json={"scenario": "SCENARIO_4_PAYMENT_RECOVERED"})
    assert response.status_code == 200
    data = response.json()
    assert data["scenario"] == "SCENARIO_4_PAYMENT_RECOVERED"
    assert data["status"] == "RECOVERED"
