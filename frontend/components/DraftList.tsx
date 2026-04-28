"use client";

import { useEffect, useState } from "react";
import { api } from "../lib/api";

type Draft = {
  id: string;
  title?: string;
  content: string;
  status: string;
};

type Props = {
  userId: string;
  refreshTrigger?: number;
};

export function DraftList({ userId, refreshTrigger }: Props) {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.listDrafts(userId);
      setDrafts(result);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [refreshTrigger]);

  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Drafts</h2>
        <button className="btn-ghost text-sm" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>
      {loading && <p className="text-sm text-slate-600">Loading drafts...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="space-y-3">
        {drafts.map((draft) => (
          <article
            key={draft.id}
            className="rounded-lg border border-slate-200 bg-slate-50 p-3"
          >
            <div className="mb-1 flex items-center justify-between">
              <span className="text-sm font-semibold">
                {draft.title || "Untitled"}
              </span>
              <span className="text-xs uppercase tracking-wide text-slate-500">
                {draft.status}
              </span>
            </div>
            <p className="whitespace-pre-wrap text-sm text-slate-800">
              {draft.content}
            </p>
          </article>
        ))}
        {!drafts.length && !loading && (
          <p className="text-sm text-slate-600">No drafts yet.</p>
        )}
      </div>
    </div>
  );
}

