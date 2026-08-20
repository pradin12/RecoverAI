"""
Tests for RecoverAI Authentication & RBAC
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_demo_login_admin():
    response = client.post("/api/auth/demo-login?role=ADMIN")
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["role"] == "ADMIN"
    assert data["token_type"] == "bearer"

def test_demo_login_finance_manager():
    response = client.post("/api/auth/demo-login?role=FINANCE_MANAGER")
    assert response.status_code == 200
    data = response.json()
    assert data["role"] == "FINANCE_MANAGER"

def test_login_invalid_credentials():
    response = client.post("/api/auth/login", json={"email": "wrong@test.com", "password": "badpassword"})
    assert response.status_code == 401

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
