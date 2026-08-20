"""
RecoverAI - FastAPI Main Application Gateway
Autonomous AI Agent for Payment Recovery
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.database import Base, engine, SessionLocal
from app.services.seed_data import seed_database

# Routers
from app.api.routers.auth import router as auth_router
from app.api.routers.dashboard import router as dashboard_router
from app.api.routers.recovery import router as recovery_router
from app.api.routers.agent import router as agent_router
from app.api.routers.customers import router as customers_router
from app.api.routers.transactions import router as transactions_router
from app.api.routers.payment_links import router as payment_links_router
from app.api.routers.webhooks import router as webhooks_router
from app.api.routers.simulation import router as simulation_router
from app.api.routers.ml import router as ml_router
from app.api.routers.audit import router as audit_router
from app.api.routers.settings import router as settings_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize tables and seed dataset
    print("[RecoverAI] Initializing database tables...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        seed_database(db, force=False)
    finally:
        db.close()
    
    print(f"[RecoverAI] Application ready at {settings.API_V1_STR}")
    yield
    # Shutdown
    print("[RecoverAI] Shutting down...")

app = FastAPI(
    title="RecoverAI — Autonomous AI Agent for Payment Recovery",
    description="Production-Grade FinTech AI/ML Platform for Payment Recovery with Razorpay Integration and Agentic Workflows.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Error Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    print(f"Unhandled exception on {request.url.path}: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred.", "path": request.url.path}
    )

# Register API Routers
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(dashboard_router, prefix=settings.API_V1_STR)
app.include_router(recovery_router, prefix=settings.API_V1_STR)
app.include_router(agent_router, prefix=settings.API_V1_STR)
app.include_router(customers_router, prefix=settings.API_V1_STR)
app.include_router(transactions_router, prefix=settings.API_V1_STR)
app.include_router(payment_links_router, prefix=settings.API_V1_STR)
app.include_router(webhooks_router, prefix=settings.API_V1_STR)
app.include_router(simulation_router, prefix=settings.API_V1_STR)
app.include_router(ml_router, prefix=settings.API_V1_STR)
app.include_router(audit_router, prefix=settings.API_V1_STR)
app.include_router(settings_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "project": "RecoverAI — Autonomous AI Agent for Payment Recovery",
        "status": "ONLINE",
        "mode": "DEMO_SANDBOX" if settings.DEMO_MODE else "LIVE_TEST_MODE",
        "version": settings.VERSION,
        "docs_url": "/docs"
    }

@app.get("/health")
def health():
    return {"status": "healthy"}
