"use client";

import { useState } from "react";
import { RELATIONSHIP_TYPES, type Entity, type Relationship, type RelationshipType } from "@/lib/types";
import { RELATIONSHIP_LABEL } from "@/lib/entityStyle";
import { api } from "@/lib/api";

interface AddRelationshipFormProps {
  caseId: string;
  entities: Entity[];
  onCreated: (relationship: Relationship) => void;
}

export default function AddRelationshipForm({ caseId, entities, onCreated }: AddRelationshipFormProps) {
  const [sourceId, setSourceId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [relType, setRelType] = useState<RelationshipType>("ASSOCIATED_WITH");
  const [confidence, setConfidence] = useState(100);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = sourceId && targetId && sourceId !== targetId;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) {
      setError("Choose two distinct entities");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const relationship = await api.relationships.create({
        case_id: caseId,
        source_entity_id: sourceId,
        target_entity_id: targetId,
        relationship_type: relType,
        confidence,
      });
      onCreated(relationship);
      setSourceId("");
      setTargetId("");
      setConfidence(100);
    } catch {
      setError("Failed to create relationship");
    } finally {
      setSubmitting(false);
    }
  }

  if (entities.length < 2) {
    return <p className="text-xs text-muted">Add at least two entities to create a link between them.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">From</label>
          <select
            value={sourceId}
            onChange={(e) => setSourceId(e.target.value)}
            className="w-full rounded border border-border bg-surface px-2 py-1.5 text-sm text-ink focus:border-signal-dim"
          >
            <option value="">Select…</option>
            {entities.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">To</label>
          <select
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            className="w-full rounded border border-border bg-surface px-2 py-1.5 text-sm text-ink focus:border-signal-dim"
          >
            <option value="">Select…</option>
            {entities.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Relationship</label>
        <select
          value={relType}
          onChange={(e) => setRelType(e.target.value as RelationshipType)}
          className="w-full rounded border border-border bg-surface px-2 py-1.5 text-sm text-ink focus:border-signal-dim"
        >
          {RELATIONSHIP_TYPES.map((type) => (
            <option key={type} value={type}>
              {RELATIONSHIP_LABEL[type]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 flex items-center justify-between text-xs font-medium uppercase tracking-wide text-muted">
          <span>Confidence</span>
          <span className="font-mono text-ink">{confidence}%</span>
        </label>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={confidence}
          onChange={(e) => setConfidence(Number(e.target.value))}
          className="w-full accent-signal"
        />
      </div>

      {error && <p className="text-xs text-unverified">{error}</p>}

      <button
        type="submit"
        disabled={submitting || !canSubmit}
        className="w-full rounded border border-signal-dim bg-signal/10 px-3 py-1.5 text-sm font-medium text-signal transition-colors hover:bg-signal/20 disabled:opacity-40"
      >
        {submitting ? "Linking…" : "Create link"}
      </button>
    </form>
  );
}
