"""
RecoverAI - Audit Log Schemas
"""

from typing import Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class AuditLogItem(BaseModel):
    id: str
    timestamp: datetime
    actor: str
    action: str
    entity_type: str
    entity_id: Optional[str]
    old_value: Optional[Dict[str, Any]] = None
    new_value: Optional[Dict[str, Any]] = None
    metadata_json: Optional[Dict[str, Any]] = None

    class Config:
        from_attributes = True
