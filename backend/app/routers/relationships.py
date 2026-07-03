from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.neo4j_client import get_neo4j_session
from app.db.postgres import get_db
from app.db import graph_repository as repo
from app.models.case import AuditLog
from app.schemas.graph import GraphResponse, RelationshipCreate, RelationshipOut

router = APIRouter(prefix="/api/relationships", tags=["relationships"])
graph_router = APIRouter(prefix="/api/graph", tags=["graph"])


@router.post("", response_model=RelationshipOut, status_code=201)
def create_relationship(
    payload: RelationshipCreate,
    session=Depends(get_neo4j_session),
    db: Session = Depends(get_db),
):
    try:
        relationship = repo.create_relationship(session, payload)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    db.add(
        AuditLog(
            case_id=payload.case_id,
            action="relationship.created",
            target_type="relationship",
            target_id=relationship.id,
            detail=f"{payload.relationship_type.value}: {payload.source_entity_id} -> {payload.target_entity_id}",
        )
    )
    db.commit()
    return relationship


@router.delete("/{relationship_id}", status_code=204)
def delete_relationship(relationship_id: str, session=Depends(get_neo4j_session)):
    deleted = repo.delete_relationship(session, relationship_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Relationship not found")
    return None


@graph_router.get("/{case_id}", response_model=GraphResponse)
def get_case_graph(case_id: str, session=Depends(get_neo4j_session)):
    nodes, edges = repo.get_case_graph(session, case_id)
    return GraphResponse(nodes=nodes, edges=edges)
