"""
RecoverAI - Analytics & Dashboard Schemas
"""

from typing import List, Dict
from pydantic import BaseModel

class DashboardSummaryKPIs(BaseModel):
    total_revenue: float
    revenue_at_risk: float
    potential_recovery: float
    recovered_revenue: float
    recovery_rate_pct: float
    failed_payments_count: int
    active_cases_count: int
    ai_actions_executed: int
    avg_recovery_time_hours: float

class RevenueRecoveryPoint(BaseModel):
    period: str
    revenue_at_risk: float
    recovered_revenue: float
    unrecovered_revenue: float

class PaymentSuccessDistribution(BaseModel):
    status: str
    count: int
    amount: float
    percentage: float

class RecoveryFunnelStage(BaseModel):
    stage: str
    count: int
    amount: float
    conversion_pct: float

class FailureReasonBreakdown(BaseModel):
    reason: str
    count: int
    percentage: float
    amount: float

class AIActionPerformance(BaseModel):
    action_type: str
    attempts: int
    success_count: int
    recovery_rate_pct: float
    recovered_amount: float

class DashboardOverviewResponse(BaseModel):
    kpis: DashboardSummaryKPIs
    revenue_chart: List[RevenueRecoveryPoint]
    payment_chart: List[PaymentSuccessDistribution]
    funnel: List[RecoveryFunnelStage]
    failure_reasons: List[FailureReasonBreakdown]
    action_performance: List[AIActionPerformance]
