"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { Case } from "@/lib/types";

interface NewCaseFormProps {
  onCreated: (newCase: Case) => void;
  onCancel: () => void;
}

function suggestIdentifier(): string {
  const year = new Date().getFullYear();
  const seq = Math.floor(Math.random() * 900 + 100);
  return `EG-${year}-${seq}`;
}

export default function NewCaseForm({ onCreated, onCancel }: NewCaseFormProps) {
  const [caseIdentifier, setCaseIdentifier] = useState(suggestIdentifier());
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !caseIdentifier.trim()) {
      setError("Case identifier and title are required");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const newCase = await api.cases.create({
        case_identifier: caseIdentifier.trim(),
        title: title.trim(),
        description: description.trim() || undefined,
      });
      onCreated(newCase);
    } catch (err) {
      const message =
        err instanceof Error && "response" in err
          ? (err as { response?: { data?: { detail?: string } } }).response?.data?.detail
          : undefined;
      setError(message || "Failed to create case");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-lg border border-border bg-surface-raised p-5 shadow-2xl">
        <h2 className="mb-4 text-sm font-medium uppercase tracking-wide text-muted">New investigation</h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">
              Case identifier
            </label>
            <input
              value={caseIdentifier}
              onChange={(e) => setCaseIdentifier(e.target.value)}
              className="w-full rounded border border-border bg-surface px-2.5 py-1.5 font-mono text-sm text-ink focus:border-signal-dim"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Fraud Investigation — Acme Corp"
              autoFocus
              className="w-full rounded border border-border bg-surface px-2.5 py-1.5 text-sm text-ink placeholder:text-muted/60 focus:border-signal-dim"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted">
              Description <span className="text-muted/60">(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full resize-none rounded border border-border bg-surface px-2.5 py-1.5 text-sm text-ink focus:border-signal-dim"
            />
          </div>

          {error && <p className="text-xs text-unverified">{error}</p>}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 rounded border border-border px-3 py-1.5 text-sm text-muted hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded border border-signal-dim bg-signal/10 px-3 py-1.5 text-sm font-medium text-signal hover:bg-signal/20 disabled:opacity-50"
            >
              {submitting ? "Creating…" : "Create case"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
