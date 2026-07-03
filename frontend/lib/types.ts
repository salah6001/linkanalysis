export type CaseStatus = "active" | "archived" | "closed";

export interface Case {
  id: string;
  case_identifier: string;
  title: string;
  description: string | null;
  status: CaseStatus;
  created_at: string;
  updated_at: string;
}

export type EntityType =
  | "Person"
  | "Organization"
  | "Domain"
  | "Infrastructure"
  | "SocialMedia"
  | "Contact"
  | "Evidence";

export interface Entity {
  id: string;
  case_id: string;
  entity_type: EntityType;
  label: string;
  properties: Record<string, string>;
}

export type RelationshipType =
  | "USES"
  | "OWNS"
  | "REGISTERED_ON"
  | "HOSTED_ON"
  | "ASSOCIATED_WITH"
  | "MENTIONED_IN"
  | "EMPLOYED_BY"
  | "CONNECTED_TO";

export interface Relationship {
  id: string;
  case_id: string;
  source_entity_id: string;
  target_entity_id: string;
  relationship_type: RelationshipType;
  confidence: number;
  properties: Record<string, string>;
}

export interface GraphData {
  nodes: Entity[];
  edges: Relationship[];
}

export interface EvidenceRecord {
  id: string;
  evidence_identifier: string;
  case_id: string;
  source: string;
  sha256_hash: string | null;
  collector: string | null;
  description: string | null;
  notes: string | null;
  collected_at: string;
}

export const ENTITY_TYPES: EntityType[] = [
  "Person",
  "Organization",
  "Domain",
  "Infrastructure",
  "SocialMedia",
  "Contact",
  "Evidence",
];

export const RELATIONSHIP_TYPES: RelationshipType[] = [
  "USES",
  "OWNS",
  "REGISTERED_ON",
  "HOSTED_ON",
  "ASSOCIATED_WITH",
  "MENTIONED_IN",
  "EMPLOYED_BY",
  "CONNECTED_TO",
];
