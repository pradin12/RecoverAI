"""
RecoverAI - Customer Intelligence Router
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.core.database import get_db
from app.models.customer import Customer
from app.models.payment import Payment
from app.models.recovery import RecoveryCase
from app.schemas.customer import CustomerResponse, CustomerDetailResponse, CustomerTimelineEvent

router = APIRouter(prefix="/customers", tags=["Customer Intelligence"])

@router.get("")
def list_customers(
    segment: Optional[str] = Query(None),
    risk_category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    db: Session = Depends(get_db)
):
    query = db.query(Customer)

    if segment and segment != "ALL":
        query = query.filter(Customer.segment == segment)

    if risk_category and risk_category != "ALL":
        query = query.filter(Customer.risk_category == risk_category)

    if search:
        search_fmt = f"%{search}%"
        query = query.filter(
            (Customer.name.ilike(search_fmt)) |
            (Customer.customer_id.ilike(search_fmt)) |
            (Customer.email.ilike(search_fmt))
        )

    total = query.count()
    customers = query.order_by(desc(Customer.clv)).offset((page - 1) * page_size).limit(page_size).all()

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "customers": customers
    }

@router.get("/{customer_id_or_code}", response_model=CustomerDetailResponse)
def get_customer_profile(customer_id_or_code: str, db: Session = Depends(get_db)):
    customer = db.query(Customer).filter(
        (Customer.id == customer_id_or_code) | (Customer.customer_id == customer_id_or_code)
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    # Generate customer timeline
    timeline = []
    payments = db.query(Payment).filter(Payment.customer_id == customer.id).order_by(desc(Payment.created_at)).limit(10).all()
    for p in payments:
        if p.status == "SUCCESS":
            timeline.append(CustomerTimelineEvent(
                timestamp=p.created_at,
                type="PAYMENT_COMPLETED",
                title=f"Payment Succeeded (₹{p.amount:,.0f})",
                description=f"Transaction {p.payment_id} processed via {p.method.upper()}.",
                amount=p.amount,
                status="SUCCESS"
            ))
        elif p.status == "FAILED":
            timeline.append(CustomerTimelineEvent(
                timestamp=p.created_at,
                type="PAYMENT_FAILED",
                title=f"Payment Failed (₹{p.amount:,.0f})",
                description=f"Transaction {p.payment_id} failed: {p.failure_reason or 'Payment Declined'}",
                amount=p.amount,
                status="FAILED"
            ))

    resp_data = CustomerDetailResponse.model_validate(customer)
    resp_data.timeline = timeline
    return resp_data
