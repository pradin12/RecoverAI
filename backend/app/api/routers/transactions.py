"""
RecoverAI - Transactions & Orders Router
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.core.database import get_db
from app.models.payment import Payment
from app.models.order import Order
from app.models.customer import Customer
from app.schemas.payment import PaymentResponse, OrderResponse

router = APIRouter(prefix="/transactions", tags=["Payments & Transactions"])

@router.get("")
def list_transactions(
    status: Optional[str] = Query(None),
    method: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    db: Session = Depends(get_db)
):
    query = db.query(Payment).join(Customer, Payment.customer_id == Customer.id)

    if status and status != "ALL":
        query = query.filter(Payment.status == status)

    if method and method != "ALL":
        query = query.filter(Payment.method == method)

    if search:
        search_fmt = f"%{search}%"
        query = query.filter(
            (Payment.payment_id.ilike(search_fmt)) |
            (Customer.name.ilike(search_fmt)) |
            (Customer.email.ilike(search_fmt))
        )

    total = query.count()
    payments = query.order_by(desc(Payment.created_at)).offset((page - 1) * page_size).limit(page_size).all()

    items = []
    for p in payments:
        items.append({
            "id": p.id,
            "payment_id": p.payment_id,
            "order_id": p.order_id,
            "customer_id": p.customer_id,
            "customer_name": p.customer.name if p.customer else "Unknown",
            "customer_email": p.customer.email if p.customer else "Unknown",
            "amount": p.amount,
            "currency": p.currency,
            "status": p.status,
            "method": p.method,
            "failure_reason": p.failure_reason,
            "error_code": p.error_code,
            "retry_count": p.retry_count,
            "created_at": p.created_at
        })

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "transactions": items
    }

@router.get("/orders")
def list_orders(page: int = Query(1, ge=1), page_size: int = Query(25, ge=1, le=100), db: Session = Depends(get_db)):
    total = db.query(Order).count()
    orders = db.query(Order).order_by(desc(Order.created_at)).offset((page - 1) * page_size).limit(page_size).all()
    return {"total": total, "orders": orders}
