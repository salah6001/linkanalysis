"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import type { Case, Entity, GraphData, Relationship } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import GraphCanvas from "@/components/GraphCanvas";
import AddEntityForm from "@/components/AddEntityForm";
import AddRelationshipForm from "@/components/AddRelationshipForm";
import EntityDetailPanel from "@/components/EntityDetailPanel";

type Tab = "entity" | "link";

export default function CaseDetailPage() {
  const params = useParams();
  const caseId = params.id as string;

  const [caseData, setCaseData] = useState<Case | null>(null);
  const [graph, setGraph] = useState<GraphData>({ nodes: [], edges: [] });
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("entity");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!caseId) return;
    Promise.all([api.cases.get(caseId), api.graph.get(caseId)])
      .then(([c, g]) => {
        setCaseData(c);
        setGraph(g);
      })
      .catch(() => setError("Could not load this case."))
      .finally(() => setLoading(false));
  }, [caseId]);

  function handleEntityCreated(entity: Entity) {
    setGraph((prev) => ({ ...prev, nodes: [...prev.nodes, entity] }));
  }

  function handleRelationshipCreated(relationship: Relationship) {
    setGraph((prev) => ({ ...prev, edges: [...prev.edges, relationship] }));
  }

  function handleEntityDeleted(entityId: string) {
    setGraph((prev) => ({
      nodes: prev.nodes.filter((n) => n.id !== entityId),
      edges: prev.edges.filter((e) => e.source_entity_id !== entityId && e.target_entity_id !== entityId),
    }));
    setSelectedEntity(null);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-muted">Loading case…</p>
      </main>
    );
  }

  if (error || !caseData) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-unverified">{error || "Case not found."}</p>
      </main>
    );
  }

  return (
    <main className="flex h-screen flex-col">
      <header className="flex items-center justify-between border-b border-border px-6 py-3">
        <div>
          <Link href="/" className="text-xs text-muted hover:text-ink">
            ← Investigations
          </Link>
          <div className="mt-1 flex items-center gap-2">
            <span className="font-mono text-xs text-muted">{caseData.case_identifier}</span>
            <StatusBadge status={caseData.status} />
          </div>
          <h1 className="text-lg font-medium text-ink">{caseData.title}</h1>
        </div>
        <div className="flex gap-4 text-right text-xs text-muted">
          <div>
            <p className="font-mono text-base text-ink">{graph.nodes.length}</p>
            <p>entities</p>
          </div>
          <div>
            <p className="font-mono text-base text-ink">{graph.edges.length}</p>
            <p>links</p>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 bg-background">
          <GraphCanvas data={graph} onSelectEntity={setSelectedEntity} />
        </div>

        <aside className="w-80 shrink-0 overflow-y-auto border-l border-border bg-surface p-4">
          {selectedEntity ? (
            <EntityDetailPanel
              entity={selectedEntity}
              onDeleted={handleEntityDeleted}
              onClose={() => setSelectedEntity(null)}
            />
          ) : (
            <>
              <div className="mb-4 flex gap-1 rounded border border-border p-0.5">
                <button
                  onClick={() => setActiveTab("entity")}
                  className={`flex-1 rounded px-2 py-1 text-xs font-medium transition-colors ${
                    activeTab === "entity" ? "bg-surface-raised text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  Add entity
                </button>
                <button
                  onClick={() => setActiveTab("link")}
                  className={`flex-1 rounded px-2 py-1 text-xs font-medium transition-colors ${
                    activeTab === "link" ? "bg-surface-raised text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  Add link
                </button>
              </div>

              {activeTab === "entity" ? (
                <AddEntityForm caseId={caseId} onCreated={handleEntityCreated} />
              ) : (
                <AddRelationshipForm
                  caseId={caseId}
                  entities={graph.nodes}
                  onCreated={handleRelationshipCreated}
                />
              )}
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
