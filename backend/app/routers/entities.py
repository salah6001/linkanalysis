from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.neo4j_client import get_neo4j_session
from app.db.postgres import get_db
from app.db import graph_repository as repo
from app.models.case import AuditLog
from app.schemas.graph import EntityCreate, EntityOut

router = APIRouter(prefix="/api/entities", tags=["entities"])


@router.post("", response_model=EntityOut, status_code=201)
def create_entity(
    payload: EntityCreate,
    session=Depends(get_neo4j_session),
    db: Session = Depends(get_db),
):
    entity = repo.create_entity(session, payload)

    db.add(
        AuditLog(
            case_id=payload.case_id,
            action="entity.created",
            target_type="entity",
            target_id=entity.id,
            detail=f"Created {entity.entity_type} entity '{entity.label}'",
        )
    )
    db.commit()
    return entity


@router.get("", response_model=list[EntityOut])
def list_entities(case_id: str, session=Depends(get_neo4j_session)):
    return repo.list_entities(session, case_id)


@router.delete("/{entity_id}", status_code=204)
def delete_entity(entity_id: str, session=Depends(get_neo4j_session)):
    deleted = repo.delete_entity(session, entity_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Entity not found")
    return None
