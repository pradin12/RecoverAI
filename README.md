# RecoverAI — Autonomous AI Agent for Payment Recovery

[![FastAPI](https://img.shields.io/badge/FastAPI-0.141.1-009688.svg?style=flat&logo=FastAPI&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18.3-61DAFB.svg?style=flat&logo=React&logoColor=black)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6.svg?style=flat&logo=TypeScript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC.svg?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-1.8.0-F7931E.svg?style=flat&logo=scikit-learn&logoColor=white)](https://scikit-learn.org)
[![Razorpay](https://img.shields.io/badge/Razorpay-Test%20Mode-0C2340.svg?style=flat&logo=Razorpay&logoColor=blue)](https://razorpay.com)

**RecoverAI** is a production-grade FinTech platform engineered to monitor, analyze, predict, and recover failed, delayed, or high-risk payments using Machine Learning and Agentic AI workflows with Razorpay Test Mode integration, signed webhooks, and human-in-the-loop governance.

---

## Key Features

- **7-Step Autonomous Recovery Cycle**: `Detect → Analyze → Predict → Decide → Act → Verify → Learn`.
- **Champion ML Model (Gradient Boosting)**: Benchmarked on 15,000 synthetic fintech transactions with **94.3% Accuracy**, **95.7% Precision/Recall**, and **0.9872 ROC-AUC**.
- **Explainable AI Intelligence**: Natural language feature attribution explaining *"Why did the model produce this score?"*.
- **Razorpay Test Mode Integration**: Dynamic Payment Link generation (`https://rzp.io/i/...`) with automatic SMS/Email triggers and fallback Sandbox mode.
- **HMAC-SHA256 Signed Webhooks**: Real-time event ingestion (`payment.failed`, `payment_link.paid`, `payment.captured`) with strict idempotency deduplication.
- **Human-in-the-Loop Governance**: Automated threshold controls (`< ₹5k` auto, `₹5k–₹50k` configurable, `> ₹50k` mandatory human approval).
- **Interactive 4-Scenario Interview Simulator**: 1-click execution of failure detection, high-value approval, payment link generation, and webhook settlement.
- **Modern FinTech Control Center**: Real-time charts (Recharts), Customer 360, Agent Activity Timeline, and compliance audit trail.

---

## System Architecture

```mermaid
graph TD
    UI[Frontend: React + Vite + TypeScript + Tailwind] -->|REST & JWT| API[FastAPI Gateway]
    API --> AGENT[Autonomous Decision Engine]
    API --> ML[Gradient Boosting ML Model]
    API --> RISK[Risk Engine 0-100]
    API --> RP[Razorpay Test Mode Client]
    API --> DB[(SQLite / PostgreSQL)]
    WH[Razorpay Webhooks] -->|HMAC-SHA256| API
```

---

## Quickstart & Local Setup

### 1. Prerequisites
- Python 3.10+
- Node.js 18+ & npm

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Run backend API server
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
- Interactive API Docs: `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/health`

### 3. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```
- Access UI: `http://localhost:5173`
- Default Admin Login: `admin@recoverai.fintech` / `RecoverAI@2026` (or use 1-Click Instant Demo Login)

### 4. Running ML Training Pipeline
```bash
# Train models and generate benchmarks
cd ml
python train.py
python evaluate.py
```

### 5. Running Automated Backend Tests
```bash
cd backend
pytest -v
```

---

## Project Structure

```
recoverai/
├── backend/
│   ├── app/
│   │   ├── agents/          # Agent providers, tools, decision engine
│   │   ├── api/routers/     # 12 REST API endpoints
│   │   ├── core/            # Config, security, database
│   │   ├── ml/              # Inference, risk scoring, explainability
│   │   ├── models/          # SQLAlchemy entity models
│   │   ├── payments/        # Razorpay Test Mode & Sandbox client
│   │   ├── schemas/         # Pydantic v2 schemas
│   │   ├── services/        # Analytics, seed data, simulation, audit
│   │   ├── webhooks/        # HMAC signed webhook dispatcher
│   │   └── main.py          # FastAPI application entrypoint
│   ├── tests/               # Pytest test suite (17 passed)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # MetricCard, StatusBadge, RiskGauge, AIExplanationCard, Layout
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # 16 views (Dashboard, Recovery, Agent, Simulator, ML, etc.)
│   │   ├── services/        # Centralized API client
│   │   └── types/           # TypeScript definitions
│   ├── package.json
│   └── vite.config.ts
├── ml/
│   ├── data/                # 15,000-row synthetic dataset generator
│   ├── models/              # Exported .joblib pipeline and metadata JSONs
│   ├── preprocessing.py     # ColumnTransformer & feature scaling
│   ├── train.py             # Multi-model benchmarking script
│   ├── evaluate.py          # ROC-AUC & confusion matrix evaluator
│   └── predict.py           # Inference engine
├── docs/
│   ├── architecture.md      # Full architectural specification
│   ├── ai-agent.md          # Agentic AI tools and decision engine
│   ├── ml.md                # ML models, features, benchmarks
│   └── demo.md              # 10-step interview demonstration walkthrough
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## License
MIT License. Developed as part of the Razorpay AI Intern Project 2026.
