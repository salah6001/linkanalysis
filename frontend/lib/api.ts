import axios from "axios";
import type {
  Case,
  Entity,
  EntityType,
  EvidenceRecord,
  GraphData,
  Relationship,
  RelationshipType,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const client = axios.create({ baseURL: API_BASE });

export const api = {
  cases: {
    list: () => client.get<Case[]>("/api/cases").then((r) => r.data),
    get: (id: string) => client.get<Case>(`/api/cases/${id}`).then((r) => r.data),
    create: (data: { case_identifier: string; title: string; description?: string }) =>
      client.post<Case>("/api/cases", data).then((r) => r.data),
    update: (id: string, data: Partial<{ title: string; description: string; status: string }>) =>
      client.patch<Case>(`/api/cases/${id}`, data).then((r) => r.data),
    remove: (id: string) => client.delete(`/api/cases/${id}`),
  },
  entities: {
    list: (caseId: string) =>
      client.get<Entity[]>("/api/entities", { params: { case_id: caseId } }).then((r) => r.data),
    create: (data: { case_id: string; entity_type: EntityType; label: string; properties?: Record<string, string> }) =>
      client.post<Entity>("/api/entities", data).then((r) => r.data),
    remove: (id: string) => client.delete(`/api/entities/${id}`),
  },
  relationships: {
    create: (data: {
      case_id: string;
      source_entity_id: string;
      target_entity_id: string;
      relationship_type: RelationshipType;
      confidence?: number;
      properties?: Record<string, string>;
    }) => client.post<Relationship>("/api/relationships", data).then((r) => r.data),
    remove: (id: string) => client.delete(`/api/relationships/${id}`),
  },
  graph: {
    get: (caseId: string) => client.get<GraphData>(`/api/graph/${caseId}`).then((r) => r.data),
  },
  evidence: {
    list: (caseId: string) =>
      client.get<EvidenceRecord[]>("/api/evidence", { params: { case_id: caseId } }).then((r) => r.data),
    create: (data: {
      evidence_identifier: string;
      case_id: string;
      source: string;
      sha256_hash?: string;
      collector?: string;
      description?: string;
      notes?: string;
    }) => client.post<EvidenceRecord>("/api/evidence", data).then((r) => r.data),
  },
};
