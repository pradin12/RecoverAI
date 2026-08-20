# RecoverAI — 10-Step Interview Demonstration Script

This document provides an interviewer-ready demonstration walkthrough showcasing RecoverAI's Agentic AI architecture, Machine Learning accuracy, and Razorpay Test Mode integration.

---

## 1-Minute Executive Elevator Pitch

> *"RecoverAI is an Autonomous AI Payment Recovery Platform tailored for Razorpay merchants. When a payment fails, rather than passively waiting or bombarding the customer, RecoverAI runs a 7-step autonomous cycle: it detects the failure, evaluates customer lifetime risk, computes an ML recovery probability using a Gradient Boosting model (94.3% accuracy), determines the optimal recovery strategy, issues a dynamic Razorpay Test Mode payment link with strict safety guardrails, and settles revenue immediately via HMAC-signed webhooks."*

---

## 10-Step Demo Walkthrough

### Step 1: Instant 1-Click Role Login
- Navigate to the login screen.
- Click **"Admin"** or **"Finance Head"** under *Instant 1-Click Demo Accounts*.
- Highlight: Enterprise RBAC roles (`ADMIN`, `FINANCE_MANAGER`, `ANALYST`) with JWT bearer authentication.

### Step 2: FinTech Executive Dashboard & Real-Time KPIs
- Point out the Hero Banner: `● AI Agent Active — Autonomous Payment Recovery`.
- Review the database-computed financial KPIs:
  - **Revenue at Risk**: Total uncollected revenue from active failed payments.
  - **Potential Recovery**: Probability-weighted yield calculated by the ML model.
  - **Recovered Revenue**: Verified settled revenue from payment links & webhooks.
  - **Recovery Rate**: Real-time yield percentage.

### Step 3: Visualizing the Recovery Velocity & Root Causes
- Show the **Revenue Recovery Timeline** area chart comparing Risk vs Recovered funds over time.
- Show the **Payment Failure Reasons Donut Chart** (Insufficient Funds, Gateway Error, Timeout, Authentication).
- Show the **Autonomous Recovery Funnel** tracking conversion from failure detection to verified settlement.

### Step 4: Exploring the Recovery Center
- Click **"Recovery Center"** in the sidebar.
- Filter by status (`DETECTED`, `PENDING_APPROVAL`, `ACTION_TAKEN`, `RECOVERED`).
- Point out the ML Recovery Probability bar, Risk Score (0-100), and Recommended Actions.

### Step 5: Deep Case Intelligence & Explainable AI Breakdown
- Click any case row (e.g. `REC-1045`).
- Walk through the 3-column analysis:
  1. **Customer 360**: CLV, successful vs failed transaction track record, segment.
  2. **Transaction Diagnostics**: Payment method, gateway error code, retry count.
  3. **AI Predictive Metrics**: 86% probability, 28/100 risk score, expected yield.
- Highlight the **Explainable AI Intelligence Box**:
  - Point out *"Why did the model produce this score?"* bullet points.
  - Show the feature attribution tags (`POSITIVE`, `NEGATIVE`, `NEUTRAL`).

### Step 6: Interactive Demo Scenario 1 (Standard Failure Recovery)
- Click **"Demo Simulator"** in the sidebar.
- Click **"Run Scenario"** on **Scenario 1: Standard Payment Failure**.
- Observe the Autonomous Agent instantly detecting the failed payment, scoring customer history, and selecting `CREATE_PAYMENT_LINK`.

### Step 7: Interactive Demo Scenario 2 (High-Value Human Approval Guardrail)
- On the Simulator page, click **"Run Scenario"** on **Scenario 2: High-Value Payment (₹75,000)**.
- Observe the Safety Guardrail triggering: Because amount exceeds ₹50,000, autonomous execution is halted and the case is routed to **Pending Human Approval**.
- Open the **Human Review Modal**, inspect the AI reasoning, and click **"Approve & Execute"**.

### Step 8: Interactive Demo Scenario 3 (Razorpay Payment Link Generation)
- Click **"Run Scenario"** on **Scenario 3: High Recovery Probability (86%)**.
- Watch the Agent generate a Razorpay Test Mode link (`https://rzp.io/i/test_...`) with short URL and expiry date.

### Step 9: Interactive Demo Scenario 4 (Signed Webhook Settlement & Revenue Recovery)
- Click **"Run Scenario"** on **Scenario 4: Webhook Settlement Simulation**.
- The simulator dispatches a cryptographically verified `payment_link.paid` webhook.
- The case immediately transitions to **RECOVERED**.
- Switch to the Dashboard: observe **Recovered Revenue** and **Recovery Rate** increase dynamically.

### Step 10: Developer & Compliance Tools
- Open **Webhooks Inspector**: Show HMAC-SHA256 signature verification status, raw JSON payloads, and the **"Replay Webhook"** button.
- Open **ML Model Insights**: Show the 3-model benchmark table (Gradient Boosting vs Random Forest vs Logistic Regression) and the interactive prediction playground.
- Open **Audit Trail**: Show immutable logs of every AI decision and human action.
- Open **Settings**: Show masked Razorpay credentials, LLM provider settings, and approval threshold limits.
