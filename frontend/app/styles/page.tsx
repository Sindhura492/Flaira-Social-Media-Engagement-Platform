"use client";

import { useState, useEffect } from "react";
import { PageShell } from "../../components/PageShell";
import { useAuth } from "../../contexts/AuthContext";
import { ProtectedRoute } from "../../components/ProtectedRoute";
import { api } from "../../lib/api";
import { Button } from "../../components/ui/button";
import { ConfirmModal } from "../../components/ConfirmModal";

export default function StylesPage() {
  const { user } = useAuth();
  const [styles, setStyles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.id) {
      loadStyles();
    }
  }, [user?.id]);

  const loadStyles = async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api.listStyles(user.id);
      setStyles(result.styles || []);
    } catch (e: any) {
      console.error("Failed to load styles:", e);
      setError(e.message || "Failed to load styles");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (styleId: string) => {
    if (!user?.id) return;
    setDeletingId(styleId);
    setError(null);
    try {
      await api.deleteStyle(styleId, user.id);
      await loadStyles();
    } catch (e: any) {
      setError(e.message || "Failed to delete style");
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  };

  return (
    <ProtectedRoute>
      <ConfirmModal
        open={!!confirmId}
        title="Delete style sample?"
        description="This will remove the saved style sample. It cannot be undone."
        destructive
        confirmLabel={deletingId ? "Deleting..." : "Delete"}
        onConfirm={() => confirmId && handleDelete(confirmId)}
        onCancel={() => !deletingId && setConfirmId(null)}
        loading={!!deletingId}
      />
      <PageShell
        title="Your Styles"
        description="View all your saved writing styles and voice samples"
      >
        <div className="space-y-6">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="text-sm font-medium text-red-800">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <svg
                  className="mx-auto h-8 w-8 animate-spin text-brand-500"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <p className="mt-4 text-sm text-slate-600">Loading styles...</p>
              </div>
            </div>
          ) : styles.length === 0 ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-center">
              <div className="mb-4 text-5xl">🎨</div>
              <h3 className="mb-2 text-lg font-semibold text-amber-900">
                No styles saved yet
              </h3>
              <p className="text-sm text-amber-800">
                Your writing styles will appear here as you create content and
                the system learns from your voice.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {styles.map((style) => (
                <div
                  key={style.id}
                  className="rounded-lg border border-slate-200 bg-white p-4 hover:border-brand-300 transition-colors"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="rounded-full bg-brand-100 px-2 py-1 text-xs font-medium text-brand-700">
                      {style.source || "Unknown"}
                    </span>
                    {style.created_at && (
                      <span className="text-xs text-slate-400">
                        {new Date(style.created_at).toLocaleDateString()}
                      </span>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setConfirmId(style.id)}
                      disabled={deletingId === style.id}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      title="Delete style"
                    >
                      {deletingId === style.id ? (
                        <svg
                          className="h-4 w-4 animate-spin"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          />
                        </svg>
                      ) : (
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      )}
                    </Button>
                  </div>
                  <p className="text-sm text-slate-700 line-clamp-4">
                    {style.content}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
            <h3 className="mb-2 text-sm font-semibold text-blue-900">
              How Styles Are Saved
            </h3>
            <ul className="space-y-1 text-xs text-blue-800">
              <li>
                • Styles are automatically learned from your high-performing
                posts
              </li>
              <li>• Your approved drafts contribute to your style library</li>
              <li>
                • The system uses these styles to match your voice in new
                content
              </li>
              <li>
                • Styles are stored securely and are unique to your account
              </li>
            </ul>
          </div>
        </div>
      </PageShell>
    </ProtectedRoute>
  );
}
