"use client";

import { useState } from "react";
import { ENTITY_TYPES, type Entity, type EntityType } from "@/lib/types";
import { ENTITY_STYLE } from "@/lib/entityStyle";
import { api } from "@/lib/api";

interface AddEntityFormProps {
  caseId: string;
  onCreated: (entity: Entity) => void;
}

export default function AddEntityForm({ caseId, onCreated }: AddEntityFormProps) {
  const [entityType, setEntityType] = useState<EntityType>("Person");
  const [label, setLabel] = useState("");
  const [propsText, setPropsText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!label.trim()) {
      setError("Label is required");
      return;
    }
    setSubmitting(true);
    setError(null);

    const properties: Record<string, string> = {};
    if (propsText.trim()) {
      for (const line of propsText.split("\n")) {
        const [key, ...rest] = line.split(":");
        if (key && rest.length) {
          properties[key.trim()] = rest.join(":").trim();
        }
      }
    }

    try {
      const entity = await api.entities.create({
        case_id: caseId,
        entity_type: entityType,
        label: label.trim(),
        properties,
      });
      onCreated(entity);
      setLabel("");
      setPropsText("");
    } catch {
      setError("Failed to create entity");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">
          Entity type
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          {ENTITY_TYPES.map((type) => {
            const active = type === entityType;
            const style = ENTITY_STYLE[type];
            return (
              <button
                key={type}
                type="button"
                onClick={() => setEntityType(type)}
                className={`rounded border px-1.5 py-1.5 text-[10px] font-medium transition-colors ${
                  active
                    ? "border-border-bright bg-surface-raised text-ink"
                    : "border-border text-muted hover:border-border-bright hover:text-ink"
                }`}
                title={type}
              >
                <span
                  className="mr-1 inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: style.color }}
                />
                {type}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">
          Label
        </label>
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="e.g. John Doe, evil-corp.net"
          className="w-full rounded border border-border bg-surface px-2.5 py-1.5 text-sm text-ink placeholder:text-muted/60 focus:border-signal-dim"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">
          Properties <span className="text-muted/60">(key: value per line)</span>
        </label>
        <textarea
          value={propsText}
          onChange={(e) => setPropsText(e.target.value)}
          placeholder={"email: j.doe@example.com\nalias: jd_2021"}
          rows={3}
          className="w-full resize-none rounded border border-border bg-surface px-2.5 py-1.5 text-xs font-mono text-ink placeholder:text-muted/50 focus:border-signal-dim"
        />
      </div>

      {error && <p className="text-xs text-unverified">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded border border-signal-dim bg-signal/10 px-3 py-1.5 text-sm font-medium text-signal transition-colors hover:bg-signal/20 disabled:opacity-50"
      >
        {submitting ? "Adding…" : "Add entity"}
      </button>
    </form>
  );
}
