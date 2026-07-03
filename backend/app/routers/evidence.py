import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.postgres import get_db
from app.models.case import AuditLog, EvidenceMetadata
from app.schemas.evidence import EvidenceCreate, EvidenceOut

router = APIRouter(prefix="/api/evidence", tags=["evidence"])


@router.post("", response_model=EvidenceOut, status_code=201)
def create_evidence(payload: EvidenceCreate, db: Session = Depends(get_db)):
    existing = (
        db.query(EvidenceMetadata)
        .filter(EvidenceMetadata.evidence_identifier == payload.evidence_identifier)
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="Evidence identifier already exists")

    evidence = EvidenceMetadata(**payload.model_dump())
    db.add(evidence)
    db.flush()

    db.add(
        AuditLog(
            case_id=payload.case_id,
            action="evidence.recorded",
            target_type="evidence",
            target_id=str(evidence.id),
            detail=f"Recorded evidence '{payload.evidence_identifier}' from {payload.source}",
        )
    )
    db.commit()
    db.refresh(evidence)
    return evidence


@router.get("", response_model=list[EvidenceOut])
def list_evidence(case_id: uuid.UUID, db: Session = Depends(get_db)):
    return (
        db.query(EvidenceMetadata)
        .filter(EvidenceMetadata.case_id == case_id)
        .order_by(EvidenceMetadata.collected_at.desc())
        .all()
    )


@router.get("/{evidence_id}", response_model=EvidenceOut)
def get_evidence(evidence_id: uuid.UUID, db: Session = Depends(get_db)):
    evidence = db.query(EvidenceMetadata).filter(EvidenceMetadata.id == evidence_id).first()
    if not evidence:
        raise HTTPException(status_code=404, detail="Evidence not found")
    return evidence
