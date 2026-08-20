"""
RecoverAI - Interactive Scenario Simulation Router
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.webhook import SimulationTriggerRequest, SimulationResult
from app.services.simulation_service import SimulationEngine
from app.services.seed_data import seed_database

router = APIRouter(prefix="/simulation", tags=["Interview Simulator"])

@router.post("/trigger", response_model=SimulationResult)
def trigger_simulation_scenario(request: SimulationTriggerRequest, db: Session = Depends(get_db)):
    """Triggers one of the 4 scripted interactive demo scenarios."""
    sc = request.scenario.upper()

    if sc == "SCENARIO_1_FAILURE_DETECT":
        res = SimulationEngine.run_scenario_1_failure_detection(db)
    elif sc == "SCENARIO_2_HIGH_VALUE_REVIEW":
        res = SimulationEngine.run_scenario_2_high_value_review(db)
    elif sc == "SCENARIO_3_AUTO_PAYMENT_LINK":
        res = SimulationEngine.run_scenario_3_high_prob_payment_link(db)
    elif sc == "SCENARIO_4_PAYMENT_RECOVERED":
        res = SimulationEngine.run_scenario_4_payment_recovered_webhook(db)
    else:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown scenario '{request.scenario}'. Allowed: SCENARIO_1_FAILURE_DETECT, SCENARIO_2_HIGH_VALUE_REVIEW, SCENARIO_3_AUTO_PAYMENT_LINK, SCENARIO_4_PAYMENT_RECOVERED"
        )

    return SimulationResult(
        scenario=res.get("scenario", sc),
        message=res.get("message", "Scenario executed"),
        case_id=res.get("case_id"),
        status=res.get("status", "SUCCESS"),
        details=res.get("details", {})
    )

@router.post("/reset-data")
def reset_seed_data(db: Session = Depends(get_db)):
    """Reseeds fresh demo dataset for clean state during presentations."""
    # Truncate / recreate or reseed
    try:
        from app.models.recovery import RecoveryCase
        from app.models.payment import Payment
        from app.models.order import Order
        from app.models.customer import Customer
        from app.models.payment_link import PaymentLink
        from app.models.agent_action import AgentAction
        from app.models.webhook_event import WebhookEvent
        from app.models.audit_log import AuditLog

        db.query(AgentAction).delete()
        db.query(PaymentLink).delete()
        db.query(RecoveryCase).delete()
        db.query(Payment).delete()
        db.query(Order).delete()
        db.query(Customer).delete()
        db.query(WebhookEvent).delete()
        db.query(AuditLog).delete()
        db.commit()

        seed_database(db, force=True)
        return {"status": "SUCCESS", "message": "Demo data successfully reseeded with 110 customers and 550 transactions."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Reset failed: {str(e)}")
