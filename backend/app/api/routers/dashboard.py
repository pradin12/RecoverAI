"""
RecoverAI - Dashboard & Executive Analytics Router
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.analytics import DashboardOverviewResponse
from app.services.analytics_service import AnalyticsService

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/overview", response_model=DashboardOverviewResponse)
def get_dashboard_overview(db: Session = Depends(get_db)):
    """Computes real-time KPIs, charts, recovery funnels, and failure breakdowns from the database."""
    return AnalyticsService.get_dashboard_overview(db)
