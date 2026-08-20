"""
RecoverAI - Audit Logs Router
"""

from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.core.database import get_db
from app.models.audit_log import AuditLog
from app.schemas.audit import AuditLogItem

router = APIRouter(prefix="/audit-logs", tags=["Audit Trail"])

@router.get("")
def list_audit_logs(
    action: Optional[str] = Query(None),
    actor: Optional[str] = Query(None),
    entity_type: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """Retrieves immutable security and operational audit trail."""
    query = db.query(AuditLog)

    if action and action != "ALL":
        query = query.filter(AuditLog.action == action)
    if actor and actor != "ALL":
        query = query.filter(AuditLog.actor == actor)
    if entity_type and entity_type != "ALL":
        query = query.filter(AuditLog.entity_type == entity_type)

    total = query.count()
    logs = query.order_by(desc(AuditLog.timestamp)).offset((page - 1) * page_size).limit(page_size).all()

    items = []
    for l in logs:
        items.append({
            "id": l.id,
            "timestamp": l.timestamp,
            "actor": l.actor,
            "action": l.action,
            "entity_type": l.entity_type,
            "entity_id": l.entity_id,
            "old_value": l.old_value,
            "new_value": l.new_value,
            "metadata_json": l.metadata_json
        })

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "logs": items
    }
