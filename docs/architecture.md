# RecoverAI — System Architecture & Design

RecoverAI is a production-grade FinTech platform engineered to monitor, analyze, predict, and recover failed, delayed, or high-risk payments using Machine Learning and Agentic AI workflows with Razorpay Test Mode integration, signed webhooks, and human-in-the-loop governance.

---

## 1. High-Level Architecture Diagram

```mermaid
graph TD
    subgraph Client_Layer["Frontend (React + Vite + TypeScript + Tailwind)"]
        UI_Dash["Fintech Dashboard & Real-Time KPIs"]
        UI_Rec["Recovery Center & Case Details"]
        UI_Agent["AI Agent Console & Execution Flow"]
        UI_Sim["Interactive 4-Scenario Simulator"]
        UI_Dev["Webhook Inspector & Audit Log"]
    end

    subgraph Backend_Gateway["FastAPI Application Gateway"]
        Auth_Service["JWT & RBAC Security Layer"]
        API_Routers["Modular REST API Routers (/api/*)"]
    end

    subgraph Intelligence_Layer["AI / ML & Agent Subsystem"]
        Agent_Engine["Autonomous Agent Decision Engine"]
        LLM_Provider["LLM Provider (OpenAI / MockLLM)"]
        ML_Inference["Gradient Boosting Recovery Model (94.3% Acc)"]
        Risk_Engine["Multidimensional Risk Engine (0-100)"]
        Explain_Engine["Natural Language Feature Explainability"]
    end

    subgraph Payment_Layer["Razorpay Integration Subsystem"]
        RP_Client["Razorpay Client (Test Mode / Sandbox)"]
        RP_Links["Payment Links Engine"]
        Signed_Webhooks["HMAC-SHA256 Signed Webhook Dispatcher"]
        Idempotency_Guard["Idempotency & Deduplication Engine"]
    end

    subgraph Persistence_Layer["Database & Storage"]
        DB[(PostgreSQL / SQLite Storage Engine)]
        Audit_Logs[(Immutable Audit Trail)]
    end

    Client_Layer -->|REST / JWT| Auth_Service
    Auth_Service --> API_Routers
    API_Routers --> Agent_Engine
    API_Routers --> ML_Inference
    API_Routers --> Risk_Engine
    API_Routers --> RP_Client
    API_Routers --> DB

    Agent_Engine --> LLM_Provider
    Agent_Engine --> ML_Inference
    Agent_Engine --> RP_Links

    Signed_Webhooks --> Idempotency_Guard
    Idempotency_Guard --> Agent_Engine
    Idempotency_Guard --> DB

    API_Routers --> Audit_Logs
```

---

## 2. Core 7-Step Autonomous Recovery Lifecycle

RecoverAI operates on an end-to-end continuous loop:

1. **Detect**: Observes payment gateways and banking networks for failed transactions (`payment.failed`), delayed settlements, or invoice aging.
2. **Analyze**: Ingests customer 360 history (lifetime value, historical payment count, past failure ratios, average payment delay, payment methods).
3. **Predict**: Passes 15 feature dimensions into the trained **Gradient Boosting** pipeline to compute recovery probability, expected recovery yield, and customer risk score.
4. **Decide**: The AI Agent structures context and selects the optimal recovery intervention (`CREATE_PAYMENT_LINK`, `SEND_REMINDER`, `RETRY_PAYMENT`, `ESCALATE_TO_HUMAN`, `SCHEDULE_FOLLOWUP`).
5. **Act**: The engine validates safety thresholds (< ₹5,000 auto-execution; > ₹50,000 mandatory human approval) and invokes the chosen tool via Razorpay APIs.
6. **Verify**: Verifies receipt from Razorpay APIs and subscribes to asynchronous webhook events.
7. **Learn**: Logs execution details into `agent_actions` and `audit_logs`, tracking conversion effectiveness to refine future decisions.

---

## 3. Data Model Architecture

The persistence tier is built on SQLAlchemy declarative models:

- `User`: RBAC permissions (`ADMIN`, `FINANCE_MANAGER`, `ANALYST`, `VIEWER`).
- `Customer`: Lifetime profile, CLV, failure rates, segment, and risk index.
- `Order`: Checkout and order specifications.
- `Payment`: Gateway transaction records with error codes, failure reasons, and retry counters.
- `RecoveryCase`: State machine (`DETECTED` → `ANALYZING` → `PENDING_APPROVAL` → `ACTION_TAKEN` → `RECOVERED` / `FAILED` / `ESCALATED`).
- `PaymentLink`: Razorpay payment links, short URLs, expiry timestamps, and settlement status.
- `AgentAction`: Full trace of every AI decision, confidence score, rationale, tool parameters, and output.
- `WebhookEvent`: Idempotency tracking and HMAC signature audit log.
- `AuditLog`: Immutable operational log.
- `SystemSetting`: Governance limits, approval thresholds, and runtime toggles.

---

## 4. Security & Guardrails

- **Backend-Only Secret Keys**: Razorpay secret keys and webhook secrets are exclusively stored server-side.
- **HMAC-SHA256 Webhook Verification**: All incoming webhooks are cryptographically authenticated before processing.
- **Idempotency Guard**: Duplicate event deliveries are deduplicated using database event hashes.
- **Strict Tool Whitelist**: The Agentic engine cannot execute arbitrary code or SQL; all executions are routed through validated Pydantic schemas.
- **Human-in-the-Loop Governance**: High-value transactions (> ₹50k) or critical risk scores (> 80) strictly require human authorization.
