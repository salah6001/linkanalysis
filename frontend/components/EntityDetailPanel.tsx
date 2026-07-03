"use client";

import type { Entity } from "@/lib/types";
import { ENTITY_STYLE } from "@/lib/entityStyle";
import { api } from "@/lib/api";

interface EntityDetailPanelProps {
  entity: Entity;
  onDeleted: (entityId: string) => void;
  onClose: () => void;
}

export default function EntityDetailPanel({ entity, onDeleted, onClose }: EntityDetailPanelProps) {
  const style = ENTITY_STYLE[entity.entity_type];

  async function handleDelete() {
    await api.entities.remove(entity.id);
    onDeleted(entity.id);
  }

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: style.color }} />
          <span className="text-xs font-medium uppercase tracking-wide text-muted">{entity.entity_type}</span>
        </div>
        <button onClick={onClose} className="text-xs text-muted hover:text-ink">
          close
        </button>
      </div>

      <h3 className="text-base font-medium text-ink">{entity.label}</h3>

      {Object.keys(entity.properties).length > 0 ? (
        <dl className="space-y-1.5 rounded border border-border bg-surface px-3 py-2">
          {Object.entries(entity.properties).map(([key, value]) => (
            <div key={key} className="flex justify-between gap-3 text-xs">
              <dt className="text-muted">{key}</dt>
              <dd className="font-mono text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-xs text-muted">No additional properties recorded.</p>
      )}

      <p className="font-mono text-[10px] text-muted/70">{entity.id}</p>

      <button
        onClick={handleDelete}
        className="w-full rounded border border-unverified/40 px-3 py-1.5 text-xs font-medium text-unverified transition-colors hover:bg-unverified/10"
      >
        Remove entity
      </button>
    </div>
  );
}
