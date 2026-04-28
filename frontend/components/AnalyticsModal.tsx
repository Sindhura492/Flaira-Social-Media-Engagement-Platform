"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import { analyticsApi } from "../lib/api/analytics";
import { useAuth } from "../contexts/AuthContext";

interface AnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaignId?: string;
  campaignName?: string;
}

export function AnalyticsModal({
  isOpen,
  onClose,
  campaignId,
  campaignName,
}: AnalyticsModalProps) {
  const { user } = useAuth();
  const [postUrl, setPostUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Step management
  const [step, setStep] = useState<"url" | "metrics">("url");
  const [parsedData, setParsedData] = useState<{
    platform: string;
    post_id: string;
  } | null>(null);

  // Manual metrics input
  const [metrics, setMetrics] = useState({
    likes: "",
    shares: "",
    comments: "",
    reach: "",
  });

  if (!isOpen) return null;

  const handleParseUrl = async () => {
    if (!postUrl.trim()) {
      setError("Please enter a post URL");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Parse URL to get platform and post ID
      const parsed = await analyticsApi.parseUrl(postUrl.trim());
      setParsedData({
        platform: parsed.platform,
        post_id: parsed.post_id,
      });

      // Automatically extract metrics from URL
      try {
        const extracted = await analyticsApi.extractMetrics(postUrl.trim());

        // If metrics were successfully extracted, automatically track the post
        if (extracted.metrics && user?.id) {
          const metrics = extracted.metrics;
          
          // Ensure we have at least some reach (required for engagement rate calculation)
          if (metrics.reach === 0 || metrics.reach === null) {
            // Estimate reach if not available
            const total_engagement = (metrics.likes || 0) + (metrics.shares || 0) + (metrics.comments || 0);
            metrics.reach = total_engagement > 0 ? total_engagement * 4 : 100;
          }
          
          // Auto-track the post with extracted metrics
          await analyticsApi.trackPost(
            extracted.post_id,
            extracted.platform,
            metrics,
            user.id,
            campaignId || undefined
          );
          
          setSuccess(true);
          setError(null);
          
          // Close modal after 2 seconds
          setTimeout(() => {
            handleClose();
          }, 2000);
          
          return; // Exit early, no need for manual entry
        }
      } catch (e: any) {
        console.error("Error extracting metrics:", e);
        // If extraction fails, show error but still allow manual entry
        setError(
          e.message || "Could not automatically extract metrics. You can enter them manually below."
        );
      }

      // Only show metrics step if auto-extraction didn't work
      setStep("metrics");
    } catch (e: any) {
      setError(
        e.message || "Failed to parse URL. Please check the URL format."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitMetrics = async () => {
    if (!parsedData || !user?.id) {
      setError("Missing required data");
      return;
    }

    // Validate metrics
    const likes = parseInt(metrics.likes) || 0;
    const shares = parseInt(metrics.shares) || 0;
    const comments = parseInt(metrics.comments) || 0;
    const reach = parseInt(metrics.reach) || 0;

    if (reach === 0) {
      setError("Please enter a reach value (at least 1)");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      await analyticsApi.trackPost(
        parsedData.post_id,
        parsedData.platform,
        {
          likes,
          shares,
          comments,
          reach,
        },
        user.id,
        campaignId || undefined
      );

      setSuccess(true);

      setTimeout(() => {
        onClose();
        setPostUrl("");
        setMetrics({ likes: "", shares: "", comments: "", reach: "" });
        setParsedData(null);
        setStep("url");
        setSuccess(false);
      }, 2000);
    } catch (e: any) {
      setError(e.message || "Failed to track post. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setStep("url");
    setError(null);
  };

  const handleClose = () => {
    onClose();
    setPostUrl("");
    setMetrics({ likes: "", shares: "", comments: "", reach: "" });
    setParsedData(null);
    setStep("url");
    setError(null);
    setSuccess(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-lg bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Track Post Analytics
            </h2>
            {campaignName && (
              <p className="mt-1 text-xs text-slate-500">{campaignName}</p>
            )}
            {parsedData && (
              <p className="mt-1 text-xs text-slate-600">
                {parsedData.platform} • Step {step === "url" ? "1" : "2"} of 2
              </p>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={handleClose}>
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </Button>
        </div>

        {/* Content */}
        <div className="px-6 py-4">
          {step === "url" ? (
            <>
              <div className="mb-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Post URL
                </label>
                <input
                  type="url"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  value={postUrl}
                  onChange={(e) => setPostUrl(e.target.value)}
                  placeholder="https://linkedin.com/posts/... or https://twitter.com/.../status/..."
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !loading && postUrl.trim()) {
                      handleParseUrl();
                    }
                  }}
                />
                <p className="mt-2 text-xs text-slate-500">
                  Paste the URL of your social media post. The system will
                  extract platform and post ID, then you can enter metrics
                  manually.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
                <p className="text-xs text-blue-800">
                  ✅ URL parsed successfully! Platform:{" "}
                  <strong>{parsedData?.platform}</strong>
                </p>
                <p className="mt-1 text-xs text-blue-700">
                  Please enter the metrics for this post manually:
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Likes
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    value={metrics.likes}
                    onChange={(e) =>
                      setMetrics({ ...metrics, likes: e.target.value })
                    }
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Shares
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    value={metrics.shares}
                    onChange={(e) =>
                      setMetrics({ ...metrics, shares: e.target.value })
                    }
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Comments
                  </label>
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    value={metrics.comments}
                    onChange={(e) =>
                      setMetrics({ ...metrics, comments: e.target.value })
                    }
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold text-slate-700">
                    Reach <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    value={metrics.reach}
                    onChange={(e) =>
                      setMetrics({ ...metrics, reach: e.target.value })
                    }
                    placeholder="Required"
                    required
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Number of unique people who saw this post
                  </p>
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {success && (
            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <p className="text-sm text-emerald-800">
                ✅ Post tracked successfully! Engagement rate will be calculated
                automatically.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
          <div>
            {step === "metrics" && (
              <Button variant="outline" onClick={handleBack} disabled={loading}>
                ← Back
              </Button>
            )}
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            {step === "url" ? (
              <Button
                onClick={handleParseUrl}
                disabled={loading || !postUrl.trim()}
              >
                {loading ? (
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
                    Parsing...
                  </>
                ) : (
                  "Next →"
                )}
              </Button>
            ) : (
              <Button
                onClick={handleSubmitMetrics}
                disabled={loading || !metrics.reach}
              >
                {loading ? (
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
                    Tracking...
                  </>
                ) : (
                  "Track Post"
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
