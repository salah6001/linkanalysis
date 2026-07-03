import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


class EvidenceCreate(BaseModel):
    evidence_identifier: str
    case_id: uuid.UUID
    source: str
    sha256_hash: Optional[str] = None
    collector: Optional[str] = None
    description: Optional[str] = None
    notes: Optional[str] = None


class EvidenceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    evidence_identifier: str
    case_id: uuid.UUID
    source: str
    sha256_hash: Optional[str] = None
    collector: Optional[str] = None
    description: Optional[str] = None
    notes: Optional[str] = None
    collected_at: datetime
