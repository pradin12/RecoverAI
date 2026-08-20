"""
Tests for RecoverAI Autonomous Agent & Decision Engine
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.database import SessionLocal
from app.models.recovery import RecoveryCase
from app.agents.decision_engine import AutonomousRecoveryAgent

client = TestClient(app)

def test_agent_status_endpoint():
    response = client.get("/api/agent/status")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] in ["ACTIVE", "PAUSED"]
    assert "auto_action_limit_inr" in data
    assert "pending_approvals_count" in data

def test_agent_recovery_cycle_execution():
    db = SessionLocal()
    try:
        case = db.query(RecoveryCase).first()
        assert case is not None

        result = AutonomousRecoveryAgent.run_recovery_cycle(db, case.id, auto_execute=True)
        assert "case_id" in result
        assert "decision" in result
        assert "timeline" in result
        assert len(result["timeline"]) >= 5
        assert result["decision"]["decision"] in [
            "CREATE_PAYMENT_LINK", "SEND_REMINDER", "RETRY_PAYMENT",
            "SCHEDULE_FOLLOWUP", "ESCALATE_TO_HUMAN", "NO_ACTION"
        ]
    finally:
        db.close()

def test_agent_action_logs_endpoint():
    response = client.get("/api/agent/actions")
    assert response.status_code == 200
    data = response.json()
    assert "actions" in data
    assert len(data["actions"]) > 0
