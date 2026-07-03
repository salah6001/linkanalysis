import enum
import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, String, DateTime, Enum, Text
from sqlalchemy.dialects.postgresql import UUID

from app.db.postgres import Base


class CaseStatus(str, enum.Enum):
    active = "active"
    archived = "archived"
    closed = "closed"


def utcnow():
    return datetime.now(timezone.utc)


class Case(Base):
    __tablename__ = "cases"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    case_identifier = Column(String, unique=True, nullable=False)  # e.g. EG-2026-001
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    status = Column(Enum(CaseStatus), nullable=False, default=CaseStatus.active)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)


class AuditLog(Base):
    """Tracks who did what to a case/evidence item and when — chain-of-custody groundwork."""

    __tablename__ = "audit_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    case_id = Column(UUID(as_uuid=True), nullable=False)
    actor = Column(String, nullable=False, default="system")  # placeholder until auth lands
    action = Column(String, nullable=False)  # e.g. "case.created", "entity.added"
    target_type = Column(String, nullable=True)  # e.g. "entity", "evidence", "relationship"
    target_id = Column(String, nullable=True)
    detail = Column(Text, nullable=True)
    timestamp = Column(DateTime(timezone=True), default=utcnow)


class EvidenceMetadata(Base):
    """Evidence record — metadata only, no file storage in this MVP."""

    __tablename__ = "evidence_metadata"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    evidence_identifier = Column(String, unique=True, nullable=False)  # e.g. EV-203
    case_id = Column(UUID(as_uuid=True), nullable=False)
    source = Column(String, nullable=False)  # e.g. "LinkedIn Screenshot"
    sha256_hash = Column(String, nullable=True)
    collector = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    notes = Column(Text, nullable=True)
    collected_at = Column(DateTime(timezone=True), default=utcnow)
