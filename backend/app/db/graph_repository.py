import json
import uuid

from neo4j import Session

from app.schemas.graph import EntityCreate, EntityOut, RelationshipCreate, RelationshipOut


def _serialize_properties(properties: dict) -> str:
    """Neo4j properties must be primitive types — nested dicts get JSON-encoded into a string."""
    return json.dumps(properties)


def _deserialize_properties(raw: str | None) -> dict:
    if not raw:
        return {}
    try:
        return json.loads(raw)
    except (json.JSONDecodeError, TypeError):
        return {}


def create_entity(session: Session, payload: EntityCreate) -> EntityOut:
    entity_id = str(uuid.uuid4())
    query = (
        "CREATE (e:Entity {"
        "id: $id, case_id: $case_id, entity_type: $entity_type, "
        "label: $label, properties: $properties"
        "}) "
        "RETURN e"
    )
    result = session.run(
        query,
        id=entity_id,
        case_id=payload.case_id,
        entity_type=payload.entity_type.value,
        label=payload.label,
        properties=_serialize_properties(payload.properties),
    )
    record = result.single()
    node = record["e"]
    return EntityOut(
        id=node["id"],
        case_id=node["case_id"],
        entity_type=node["entity_type"],
        label=node["label"],
        properties=_deserialize_properties(node.get("properties")),
    )


def list_entities(session: Session, case_id: str) -> list[EntityOut]:
    query = "MATCH (e:Entity {case_id: $case_id}) RETURN e ORDER BY e.label"
    result = session.run(query, case_id=case_id)
    entities = []
    for record in result:
        node = record["e"]
        entities.append(
            EntityOut(
                id=node["id"],
                case_id=node["case_id"],
                entity_type=node["entity_type"],
                label=node["label"],
                properties=_deserialize_properties(node.get("properties")),
            )
        )
    return entities


def delete_entity(session: Session, entity_id: str) -> bool:
    query = "MATCH (e:Entity {id: $id}) DETACH DELETE e RETURN count(e) as deleted"
    result = session.run(query, id=entity_id)
    record = result.single()
    return record["deleted"] > 0


def create_relationship(session: Session, payload: RelationshipCreate) -> RelationshipOut:
    rel_id = str(uuid.uuid4())
    query = (
        "MATCH (source:Entity {id: $source_id}), (target:Entity {id: $target_id}) "
        "CREATE (source)-[r:LINK {"
        "id: $rel_id, case_id: $case_id, relationship_type: $relationship_type, "
        "confidence: $confidence, properties: $properties"
        "}]->(target) "
        "RETURN r"
    )
    result = session.run(
        query,
        source_id=payload.source_entity_id,
        target_id=payload.target_entity_id,
        rel_id=rel_id,
        case_id=payload.case_id,
        relationship_type=payload.relationship_type.value,
        confidence=payload.confidence,
        properties=_serialize_properties(payload.properties),
    )
    record = result.single()
    if record is None:
        raise ValueError("Source or target entity not found")
    rel = record["r"]
    return RelationshipOut(
        id=rel["id"],
        case_id=rel["case_id"],
        source_entity_id=payload.source_entity_id,
        target_entity_id=payload.target_entity_id,
        relationship_type=rel["relationship_type"],
        confidence=rel["confidence"],
        properties=_deserialize_properties(rel.get("properties")),
    )


def get_case_graph(session: Session, case_id: str) -> tuple[list[EntityOut], list[RelationshipOut]]:
    entities = list_entities(session, case_id)

    query = (
        "MATCH (source:Entity {case_id: $case_id})-[r:LINK]->(target:Entity {case_id: $case_id}) "
        "RETURN r, source.id as source_id, target.id as target_id"
    )
    result = session.run(query, case_id=case_id)
    relationships = []
    for record in result:
        rel = record["r"]
        relationships.append(
            RelationshipOut(
                id=rel["id"],
                case_id=rel["case_id"],
                source_entity_id=record["source_id"],
                target_entity_id=record["target_id"],
                relationship_type=rel["relationship_type"],
                confidence=rel["confidence"],
                properties=_deserialize_properties(rel.get("properties")),
            )
        )
    return entities, relationships


def delete_relationship(session: Session, relationship_id: str) -> bool:
    query = "MATCH ()-[r:LINK {id: $id}]-() DELETE r RETURN count(r) as deleted"
    result = session.run(query, id=relationship_id)
    record = result.single()
    return record["deleted"] > 0
