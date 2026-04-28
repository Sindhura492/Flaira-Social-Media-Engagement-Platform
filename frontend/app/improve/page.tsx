"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { PageShell } from "../../components/PageShell";
import { Button } from "../../components/ui/button";
import { Select } from "../../components/ui/select";
import { useImprove } from "../../lib/hooks";
import { useAuth } from "../../contexts/AuthContext";
import { ProtectedRoute } from "../../components/ProtectedRoute";
import { cn } from "../../lib/utils";
import { api } from "../../lib/api";
import type { ImproveResponse } from "../../lib/types";

type Platform = "linkedin" | "twitter" | "instagram";

const GOAL_OPTIONS = [
  {
    value: "shorten",
    label: "Make it Shorter",
    description: "Condense content while keeping key points",
    icon: "📏",
  },
  {
    value: "expand",
    label: "Expand & Elaborate",
    description: "Add more detail and context",
    icon: "📝",
  },
  {
    value: "simplify",
    label: "Simplify Language",
    description: "Use simpler, clearer words",
    icon: "💡",
  },
  {
    value: "formalize",
    label: "Make it Professional",
    description: "Use formal, business-appropriate tone",
    icon: "💼",
  },
  {
    value: "casual",
    label: "Make it Casual",
    description: "Use friendly, conversational tone",
    icon: "😊",
  },
  {
    value: "engaging",
    label: "Increase Engagement",
    description: "Add hooks, questions, and call-to-actions",
    icon: "🔥",
  },
  {
    value: "viral",
    label: "Optimize for Virality",
    description: "Make it shareable and attention-grabbing",
    icon: "🚀",
  },
];

const PLATFORM_OPTIONS: { value: Platform; label: string; icon: string }[] = [
  { value: "linkedin", label: "LinkedIn", icon: "💼" },
  { value: "twitter", label: "X (Twitter)", icon: "🐦" },
  { value: "instagram", label: "Instagram", icon: "📸" },
];

export default function ImprovePage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const [draft, setDraft] = useState("");
  const [goal, setGoal] = useState("shorten");
  const [platform, setPlatform] = useState<Platform>("linkedin");
  const [loadingDraft, setLoadingDraft] = useState(false);
  const improve = useImprove();

  // Load draft from URL query parameter or sessionStorage
  useEffect(() => {
    const draftId = searchParams.get("draftId");
    const draftParam = searchParams.get("draft"); // Fallback for old URLs

    if (draftId) {
      // Try to get from sessionStorage first (faster, no API call needed)
      const storedContent = sessionStorage.getItem(`draft_${draftId}`);
      if (storedContent) {
        console.log("Found draft in sessionStorage:", draftId);
        setDraft(storedContent);
        // Clean up after reading
        sessionStorage.removeItem(`draft_${draftId}`);
        sessionStorage.removeItem(`draft_${draftId}_meta`);
        return;
      }

      console.log(
        "Draft not in sessionStorage, fetching from API:",
        draftId,
        "User:",
        user?.id
      );

      // If not in sessionStorage, fetch from API
      if (user?.id && draftId) {
        setLoadingDraft(true);
        api
          .getDraft(draftId, user.id)
          .then((response: any) => {
            console.log("Draft fetched successfully:", response);
            if (response && response.content) {
              setDraft(response.content);
            } else {
              console.warn("Draft fetched but no content found:", response);
            }
          })
          .catch((error) => {
            console.error("Failed to fetch draft:", error);
            console.error("Draft ID:", draftId);
            console.error("User ID:", user.id);
            // Show user-friendly error message
            alert(
              "Failed to load draft. The draft may have been deleted or you don't have access to it. Please paste the content manually."
            );
          })
          .finally(() => {
            setLoadingDraft(false);
          });
      } else {
        console.warn("Cannot fetch draft - missing user ID or draft ID", {
          userId: user?.id,
          draftId,
        });
      }
    } else if (draftParam) {
      // Fallback: decode from URL (for old links, but limit length)
      try {
        // Only decode if URL is reasonable length (avoid browser issues)
        if (draftParam.length < 2000) {
          const decodedDraft = decodeURIComponent(draftParam);
          setDraft(decodedDraft);
        } else {
          console.warn("Draft URL too long, please use draftId parameter");
        }
      } catch (error) {
        console.error("Failed to decode draft from URL:", error);
      }
    }
  }, [searchParams, user?.id]);

  const handleImprove = () => {
    if (!draft.trim() || !user?.id) return;
    improve.mutate(
      { user_id: user.id, draft, goal, platform },
      {
        onSuccess: () => {
          // Clear the draft field after successful improvement
          setDraft("");
        },
      }
    );
  };

  const selectedGoal = GOAL_OPTIONS.find((g) => g.value === goal);

  return (
    <ProtectedRoute>
      <PageShell
        title="Improve Content"
        description="Refine your drafts with AI-powered optimization"
      >
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column: Input */}
          <div className="lg:col-span-2 space-y-6">
            {/* Draft Input */}
            <div className="card">
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                Paste Your Draft
              </label>
              {loadingDraft && (
                <div className="mb-3 flex items-center gap-2 text-sm text-slate-600">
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
                  Loading draft...
                </div>
              )}
              <textarea
                className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                rows={12}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  draft
                    ? "Your draft content will appear here..."
                    : "Paste your draft content here, or click 'Improve' from a draft in your library..."
                }
                disabled={loadingDraft}
              />
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>{draft.length} characters</span>
                <span>{draft.split(/\s+/).filter(Boolean).length} words</span>
              </div>
            </div>

            {/* Goal Selection */}
            <div className="card">
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                Improvement Goal
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                {GOAL_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setGoal(option.value)}
                    className={cn(
                      "group relative flex items-start gap-3 rounded-lg border-2 p-3 text-left transition-all duration-200",
                      goal === option.value
                        ? "border-brand-500 bg-brand-50 shadow-md"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                    )}
                  >
                    <span className="text-2xl">{option.icon}</span>
                    <div className="flex-1">
                      <div
                        className={cn(
                          "text-sm font-semibold",
                          goal === option.value
                            ? "text-brand-700"
                            : "text-slate-900"
                        )}
                      >
                        {option.label}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-600">
                        {option.description}
                      </div>
                    </div>
                    {goal === option.value && (
                      <div className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-brand-500 flex items-center justify-center">
                        <svg
                          className="h-3 w-3 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Platform Selection */}
            <div className="card">
              <label className="mb-3 block text-sm font-semibold text-slate-700">
                Target Platform
              </label>
              <Select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="w-full"
              >
                {PLATFORM_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.icon} {opt.label}
                  </option>
                ))}
              </Select>
            </div>

            {/* Improve Button */}
            <Button
              onClick={handleImprove}
              disabled={improve.isPending || !draft.trim()}
              size="lg"
              className="w-full shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl"
            >
              {improve.isPending ? (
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
                  Improving...
                </>
              ) : (
                <>
                  <svg
                    className="mr-2 h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                  Improve Content
                </>
              )}
            </Button>

            {/* Error Display */}
            {improve.error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-medium text-red-800">
                  {(improve.error as Error).message}
                </p>
              </div>
            )}
          </div>

          {/* Right Column: Result */}
          <div className="space-y-6">
            <div className="card sticky top-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">
                  Improved Result
                </h3>
                {improve.data ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-700">
                    ✓ Done
                  </span>
                ) : null}
              </div>
              {improve.data ? (
                (() => {
                  const data = improve.data as ImproveResponse;
                  return (
                    <div className="space-y-4">
                      {data.title && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Title
                          </p>
                          <p className="mt-1 text-sm font-semibold text-slate-900">
                            {data.title}
                          </p>
                        </div>
                      )}
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Content
                        </p>
                        <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-4">
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                            {data.content}
                          </p>
                        </div>
                      </div>
                      {data.metadata?.hashtags && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Hashtags
                          </p>
                          <p className="mt-1 text-sm text-blue-600">
                            {data.metadata.hashtags}
                          </p>
                        </div>
                      )}
                      <div className="flex items-center gap-2 pt-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            setDraft(data.content);
                          }}
                        >
                          Use as New Draft
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            navigator.clipboard.writeText(data.content);
                          }}
                        >
                          Copy
                        </Button>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 py-12">
                  <div className="mb-4 text-4xl">✨</div>
                  <p className="text-center text-sm font-medium text-slate-600">
                    Your improved content will appear here
                  </p>
                  <p className="mt-1 text-center text-xs text-slate-500">
                    Select a goal and click "Improve Content"
                  </p>
                </div>
              )}
            </div>

            {/* Info Card */}
            <div className="card bg-gradient-to-br from-brand-50 to-purple-50">
              <h4 className="mb-2 text-sm font-semibold text-slate-900">
                💡 Tips
              </h4>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>Paste your draft content in the text area</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>
                    Choose an improvement goal that matches your needs
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>Select the target platform for optimal formatting</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </PageShell>
    </ProtectedRoute>
  );
}
