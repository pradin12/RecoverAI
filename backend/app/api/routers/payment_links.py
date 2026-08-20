"""
RecoverAI - Razorpay Payment Links Router
"""

from typing import Optional
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.core.database import get_db
from app.models.payment_link import PaymentLink
from app.models.customer import Customer
from app.models.recovery import RecoveryCase
from app.schemas.payment import PaymentLinkCreate, PaymentLinkResponse
from app.payments.razorpay_client import razorpay_client
from app.services.audit_service import log_audit_event

router = APIRouter(prefix="/payment-links", tags=["Razorpay Payment Links"])

@router.get("")
def list_payment_links(
    status: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    db: Session = Depends(get_db)
):
    query = db.query(PaymentLink).join(Customer)

    if status and status != "ALL":
        query = query.filter(PaymentLink.status == status)

    total = query.count()
    links = query.order_by(desc(PaymentLink.created_at)).offset((page - 1) * page_size).limit(page_size).all()

    items = []
    for l in links:
        customer = db.query(Customer).filter(Customer.id == l.customer_id).first()
        items.append({
            "id": l.id,
            "link_id": l.link_id,
            "case_id": l.case_id,
            "customer_id": l.customer_id,
            "customer_name": customer.name if customer else "Unknown",
            "customer_email": customer.email if customer else "Unknown",
            "amount": l.amount,
            "currency": l.currency,
            "description": l.description,
            "short_url": l.short_url,
            "status": l.status,
            "expire_by": l.expire_by,
            "paid_at": l.paid_at,
            "created_at": l.created_at
        })

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "payment_links": items
    }

@router.post("", response_model=PaymentLinkResponse)
def create_manual_payment_link(request: PaymentLinkCreate, db: Session = Depends(get_db)):
    """Generates an on-demand Razorpay Test Mode Payment Link."""
    customer = db.query(Customer).filter((Customer.id == request.customer_id) | (Customer.customer_id == request.customer_id)).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    rzp_res = razorpay_client.create_payment_link(
        customer_name=customer.name,
        customer_email=customer.email,
        customer_phone=customer.phone,
        amount=request.amount,
        description=request.description or f"Manual Payment Link for {customer.name}",
        expire_in_days=request.expire_in_days
    )

    plink = PaymentLink(
        link_id=rzp_res["id"],
        case_id=request.case_id,
        customer_id=customer.id,
        amount=request.amount,
        currency="INR",
        description=request.description,
        short_url=rzp_res["short_url"],
        status="created",
        expire_by=datetime.now(timezone.utc) + timedelta(days=request.expire_in_days)
    )
    db.add(plink)
    db.commit()
    db.refresh(plink)

    log_audit_event(
        db=db,
        actor="ADMIN",
        action="MANUAL_PAYMENT_LINK_CREATED",
        entity_type="PaymentLink",
        entity_id=plink.link_id,
        new_value={"amount": plink.amount, "url": plink.short_url}
    )

    return PaymentLinkResponse(
        id=plink.id,
        link_id=plink.link_id,
        case_id=plink.case_id,
        customer_id=plink.customer_id,
        customer_name=customer.name,
        customer_email=customer.email,
        amount=plink.amount,
        currency=plink.currency,
        description=plink.description,
        short_url=plink.short_url,
        status=plink.status,
        expire_by=plink.expire_by,
        paid_at=plink.paid_at,
        created_at=plink.created_at
    )
