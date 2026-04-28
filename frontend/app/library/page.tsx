"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PageShell } from "../../components/PageShell";
import { useDrafts } from "../../lib/hooks";
import { Button } from "../../components/ui/button";
import { api } from "../../lib/api";
import { cn } from "../../lib/utils";
import { useAuth } from "../../contexts/AuthContext";
import { ProtectedRoute } from "../../components/ProtectedRoute";
import { DraftModal } from "../../components/DraftModal";
import { ConfirmModal } from "../../components/ConfirmModal";
import type { Draft } from "../../lib/types";

export default function LibraryPage() {
  const { user } = useAuth();
  const router = useRouter();
  const drafts = useDrafts(user?.id || "");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [viewingDraft, setViewingDraft] = useState<Draft | null>(null);
  const [confirmDraftId, setConfirmDraftId] = useState<string | null>(null);

  // Debug logging (only in development)
  useEffect(() => {
    if (process.env.NODE_ENV === "development" && user?.id) {
      console.log("Library: User ID:", user.id);
      console.log("Library: Drafts data:", drafts.data);
      console.log("Library: Drafts loading:", drafts.isLoading);
      console.log("Library: Drafts error:", drafts.error);
    }
  }, [user?.id, drafts.data, drafts.isLoading, drafts.error]);

  const handleDelete = async (draftId: string) => {
    setDeletingId(draftId);
    try {
      await api.deleteDraft(draftId);
      drafts.refetch();
    } catch (error) {
      console.error("Failed to delete draft", error);
    } finally {
      setDeletingId(null);
      setConfirmDraftId(null);
    }
  };

  const getPlatformIcon = (platform?: string) => {
    switch (platform?.toLowerCase()) {
      case "linkedin":
        return "💼";
      case "twitter":
        return "🐦";
      case "instagram":
        return "📸";
      default:
        return "📝";
    }
  };

  const getPlatformColor = (platform?: string) => {
    switch (platform?.toLowerCase()) {
      case "linkedin":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "twitter":
        return "bg-black text-white border-black";
      case "instagram":
        return "bg-gradient-to-r from-purple-500 to-pink-500 text-white border-purple-300";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  if (!user?.id) {
    return null;
  }

  return (
    <ProtectedRoute>
      <DraftModal
        draft={viewingDraft}
        isOpen={!!viewingDraft}
        onClose={() => setViewingDraft(null)}
      />
      <PageShell
        title="Draft Library"
        description="View and manage all your generated content"
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => drafts.refetch()}
            disabled={drafts.isLoading}
          >
            {drafts.isLoading ? (
              <>
                <svg
                  className="mr-2 h-4 w-4 animate-spin"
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
                Loading...
              </>
            ) : (
              <>
                <svg
                  className="mr-2 h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Refresh
              </>
            )}
          </Button>
        }
      >
        {drafts.isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <svg
                className="mx-auto h-12 w-12 animate-spin text-brand-500"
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
              <p className="mt-4 text-sm text-slate-600">Loading drafts...</p>
            </div>
          </div>
        )}

        {(() => {
          const hasDrafts =
            !drafts.isLoading &&
            drafts.data &&
            Array.isArray(drafts.data) &&
            drafts.data.length > 0;

          if (!hasDrafts) return null;

          return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {(drafts.data as Draft[]).map((draft) => (
                <article
                  key={draft.id}
                  className="group relative flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-lg"
                >
                  {/* Header */}
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <span
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-lg border text-sm font-semibold",
                            getPlatformColor(draft.metadata?.platform)
                          )}
                        >
                          {getPlatformIcon(draft.metadata?.platform)}
                        </span>
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900">
                            {draft.title || "Untitled Draft"}
                          </h3>
                          {draft.metadata?.platform && (
                            <p className="text-xs text-slate-500 capitalize">
                              {draft.metadata.platform}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDelete(draft.id)}
                      disabled={deletingId === draft.id}
                      className={cn(
                        "opacity-0 transition-opacity group-hover:opacity-100",
                        "rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600",
                        "disabled:opacity-50"
                      )}
                      title="Delete draft"
                    >
                      {deletingId === draft.id ? (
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
                    </button>
                  </div>

                  {/* Content Preview */}
                  <div className="mb-3 flex-1">
                    <p className="line-clamp-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                      {draft.content}
                    </p>
                  </div>

                  {/* Hashtags */}
                  {draft.metadata?.hashtags && (
                    <div className="mb-3 rounded-lg bg-purple-50 p-2">
                      <p className="text-xs font-medium text-purple-800">
                        {draft.metadata.hashtags}
                      </p>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                    <span
                      className={cn(
                        "rounded-full px-2 py-1 text-xs font-medium",
                        draft.status === "draft"
                          ? "bg-slate-100 text-slate-700"
                          : "bg-emerald-100 text-emerald-700"
                      )}
                    >
                      {draft.status}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setViewingDraft(draft)}
                        className="text-xs"
                        title="View full draft"
                      >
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
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          navigator.clipboard.writeText(draft.content);
                        }}
                        className="text-xs"
                      >
                        Copy
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          // Store draft content in sessionStorage to avoid long URLs
                          if (draft.content) {
                            console.log(
                              "Storing draft in sessionStorage:",
                              draft.id,
                              "Content length:",
                              draft.content.length
                            );
                            sessionStorage.setItem(
                              `draft_${draft.id}`,
                              draft.content
                            );
                            // Verify it was stored
                            const stored = sessionStorage.getItem(
                              `draft_${draft.id}`
                            );
                            console.log(
                              "Verification - stored content length:",
                              stored?.length || 0
                            );
                          } else {
                            console.warn(
                              "Draft has no content to store:",
                              draft
                            );
                          }
                          // Pass draft ID instead of full content
                          router.push(`/improve?draftId=${draft.id}`);
                        }}
                        className="text-xs"
                      >
                        Improve
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          );
        })()}

        {drafts.error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-800">
              Error loading drafts: {(drafts.error as Error).message}
            </p>
          </div>
        )}

        {!drafts.isLoading &&
          !drafts.error &&
          (!drafts.data ||
            !Array.isArray(drafts.data) ||
            drafts.data.length === 0) && (
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 py-16">
              <div className="mb-4 text-5xl">📚</div>
              <h3 className="mb-2 text-lg font-semibold text-slate-900">
                No drafts yet
              </h3>
              <p className="mb-6 text-center text-sm text-slate-600">
                Start creating content to see your drafts here
              </p>
              <Button onClick={() => (window.location.href = "/create")}>
                Create Your First Draft
              </Button>
            </div>
          )}
      </PageShell>
    </ProtectedRoute>
  );
}
