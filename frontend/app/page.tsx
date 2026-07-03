"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Case } from "@/lib/types";
import StatusBadge from "@/components/StatusBadge";
import NewCaseForm from "@/components/NewCaseForm";

export default function HomePage() {
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewCase, setShowNewCase] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.cases
      .list()
      .then(setCases)
      .catch(() => setError("Could not reach the API. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-10">
      <header className="mb-8 flex items-baseline justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-signal">MLAP</p>
          <h1 className="text-2xl font-medium text-ink">Investigations</h1>
        </div>
        <button
          onClick={() => setShowNewCase(true)}
          className="rounded border border-signal-dim bg-signal/10 px-3 py-1.5 text-sm font-medium text-signal hover:bg-signal/20"
        >
          + New case
        </button>
      </header>

      {error && (
        <div className="mb-6 rounded border border-unverified/40 bg-unverified/10 px-4 py-3 text-sm text-unverified">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-muted">Loading cases…</p>
      ) : cases.length === 0 && !error ? (
        <div className="rounded-lg border border-dashed border-border px-6 py-16 text-center">
          <p className="text-sm text-muted">No investigations yet.</p>
          <button
            onClick={() => setShowNewCase(true)}
            className="mt-3 text-sm font-medium text-signal hover:underline"
          >
            Open your first case
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {cases.map((c) => (
            <Link
              key={c.id}
              href={`/cases/${c.id}`}
              className="block rounded-lg border border-border bg-surface px-4 py-3 transition-colors hover:border-border-bright hover:bg-surface-raised"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted">{c.case_identifier}</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <h2 className="mt-0.5 text-sm font-medium text-ink">{c.title}</h2>
                  {c.description && <p className="mt-0.5 text-xs text-muted">{c.description}</p>}
                </div>
                <span className="text-xs text-muted">
                  {new Date(c.created_at).toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showNewCase && (
        <NewCaseForm
          onCreated={(newCase) => {
            setCases((prev) => [newCase, ...prev]);
            setShowNewCase(false);
          }}
          onCancel={() => setShowNewCase(false)}
        />
      )}
    </main>
  );
}
