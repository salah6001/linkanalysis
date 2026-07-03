from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class EntityType(str, Enum):
    person = "Person"
    organization = "Organization"
    domain = "Domain"
    infrastructure = "Infrastructure"
    social_media = "SocialMedia"
    contact = "Contact"
    evidence = "Evidence"


class RelationshipType(str, Enum):
    uses = "USES"
    owns = "OWNS"
    registered_on = "REGISTERED_ON"
    hosted_on = "HOSTED_ON"
    associated_with = "ASSOCIATED_WITH"
    mentioned_in = "MENTIONED_IN"
    employed_by = "EMPLOYED_BY"
    connected_to = "CONNECTED_TO"


class EntityCreate(BaseModel):
    case_id: str
    entity_type: EntityType
    label: str = Field(..., description="Display name, e.g. a person's name or a domain")
    properties: dict = Field(default_factory=dict, description="Arbitrary attributes, e.g. email, alias, DOB")


class EntityOut(BaseModel):
    id: str
    case_id: str
    entity_type: EntityType
    label: str
    properties: dict


class RelationshipCreate(BaseModel):
    case_id: str
    source_entity_id: str
    target_entity_id: str
    relationship_type: RelationshipType
    confidence: Optional[int] = Field(default=100, ge=0, le=100)
    properties: dict = Field(default_factory=dict)


class RelationshipOut(BaseModel):
    id: str
    case_id: str
    source_entity_id: str
    target_entity_id: str
    relationship_type: RelationshipType
    confidence: int
    properties: dict


class GraphResponse(BaseModel):
    nodes: list[EntityOut]
    edges: list[RelationshipOut]
