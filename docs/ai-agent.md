# RecoverAI — Autonomous AI Agent Architecture

RecoverAI is built around an autonomous, tool-calling Agentic AI engine designed specifically for payment recovery workflows in fintech SaaS and e-commerce platforms.

---

## 1. Agent Decision Framework

The agent is powered by a provider-agnostic abstraction:
```
LLMProvider (Abstract Base)
├── OpenAIProvider (GPT-4o-mini / OpenAI Compatible JSON Tool Calling)
└── MockLLMProvider (Deterministic, calibrated heuristic engine for 100% reliable offline testing)
```

### Context Schema Ingested by the Agent:
```json
{
  "case_id": "REC-1045",
  "customer_id": "cust_1024",
  "customer_name": "TechNova Solutions Pvt Ltd",
  "transaction_amount": 8600.0,
  "days_overdue": 4,
  "recovery_probability": 0.86,
  "risk_score": 28.0,
  "retry_count": 1,
  "failure_reason": "UPI PIN Retry Limit Exceeded"
}
```

### Validated Structured JSON Output (Pydantic / Zod Guard):
```json
{
  "decision": "CREATE_PAYMENT_LINK",
  "priority": "HIGH",
  "reason": "Customer has strong historical payment reliability and favorable 4-day overdue recovery window.",
  "confidence": 0.91,
  "requires_human_approval": false,
  "suggested_tool": "create_payment_link",
  "tool_parameters": {
    "amount": 8600.0,
    "customer_id": "cust_1024",
    "case_id": "REC-1045"
  }
}
```

---

## 2. Predefined Safe Tools Whitelist

The agent has access strictly to predefined, schema-validated tools:

1. `get_customer_history(customer_id)`: Retrieves customer lifetime value, success ratio, risk scores.
2. `get_transaction_details(payment_id)`: Extracts gateway error codes, retry count, failure reason.
3. `calculate_recovery_probability(case_id)`: Invokes trained Gradient Boosting ML inference pipeline.
4. `calculate_risk_score(case_id)`: Evaluates customer overdue delay, amount deviation, risk index.
5. `create_payment_link(case_id)`: Generates Razorpay Test Mode Payment Link with short URL.
6. `generate_reminder(case_id)`: Dispatches automated SMS/Email payment reminder notification.
7. `escalate_case(case_id, reason)`: Routes high-risk or high-value cases to Human Approval queue.
8. `record_agent_action(case_id, ...)`: Persists decision, tool params, and result into immutable audit log.

---

## 3. Human-in-the-Loop Governance & Guardrails

The AI Agent never operates without governance rules:

- **Amount < ₹5,000**: Autonomous execution allowed.
- **Amount ₹5,000 – ₹50,000**: Configurable policy (autonomous or human approval).
- **Amount > ₹50,000**: **Mandatory Human-in-the-Loop Approval**.
- **Critical Risk (Score > 80/100)**: Mandatory Finance Review.

For flagged cases, the system pauses execution, creates a `PENDING_APPROVAL` case, and presents a review modal allowing managers to **Approve**, **Reject**, or **Modify** the proposed strategy.

---

## 4. Agent Safety & Guardrail Rules

- **Zero Arbitrary Execution**: The LLM cannot execute raw Python, bash, or unvalidated SQL.
- **Zero Hallucination of Payment Status**: Payment settlement status is never determined by LLM speculation; it requires a cryptographically verified Razorpay API response or HMAC signed webhook.
- **Zero Exposure of Sensitive Credentials**: No card numbers, CVVs, or gateway secret keys are ever ingested or passed to the LLM.
