"use client";

import { useState, useEffect } from "react";
import { PageShell } from "../../components/PageShell";
import { Button } from "../../components/ui/button";
import { analyticsApi } from "../../lib/api/analytics";
import { campaignsApi } from "../../lib/api/campaigns";
import { useAuth } from "../../contexts/AuthContext";
import { ProtectedRoute } from "../../components/ProtectedRoute";
import { AnalyticsModal } from "../../components/AnalyticsModal";
import { AnalyticsCharts } from "../../components/AnalyticsCharts";
import { AnalyticsGuide } from "../../components/AnalyticsGuide";
import { cn } from "../../lib/utils";

type ViewMode = "campaign" | "all";

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<ViewMode>("all");
  const [campaignId, setCampaignId] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [selectedCampaignForModal, setSelectedCampaignForModal] =
    useState<any>(null);

  useEffect(() => {
    if (user?.id) {
      loadCampaigns();
      if (viewMode === "all") {
        handleFetchAll();
      }
    }
  }, [user?.id, viewMode]);

  const loadCampaigns = async () => {
    if (!user?.id) return;
    setLoadingList(true);
    try {
      const result = await campaignsApi.list(user.id);
      setCampaigns(result.campaigns || []);
    } catch (e: any) {
      console.error("Failed to load campaigns:", e);
    } finally {
      setLoadingList(false);
    }
  };

  const handleFetch = async () => {
    if (!campaignId.trim() || !user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const result = await analyticsApi.getCampaignResults(campaignId, user.id);
      console.log("Analytics data for campaign:", campaignId, result);
      setResults(result);
    } catch (e: any) {
      console.error("Failed to fetch analytics:", e);
      setError(e.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  const handleFetchAll = async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const result = await analyticsApi.getUserAllPosts(user.id);
      console.log("All posts analytics:", result);
      setResults(result);
    } catch (e: any) {
      console.error("Failed to fetch all posts analytics:", e);
      setError(e.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAnalyticsModal = (campaign?: any) => {
    setSelectedCampaignForModal(
      campaign || campaigns.find((c) => c.id === campaignId)
    );
    setShowAnalyticsModal(true);
  };

  const handleCloseAnalyticsModal = () => {
    setShowAnalyticsModal(false);
    setSelectedCampaignForModal(null);
    // Refresh results based on current view mode
    if (viewMode === "campaign" && campaignId) {
      handleFetch();
    } else if (viewMode === "all") {
      handleFetchAll();
    }
  };

  if (!user) return null;

  return (
    <ProtectedRoute>
      <AnalyticsModal
        isOpen={showAnalyticsModal}
        onClose={handleCloseAnalyticsModal}
        campaignId={selectedCampaignForModal?.id}
        campaignName={selectedCampaignForModal?.name}
      />
      <PageShell
        title="Analytics & Results"
        description="Track performance and ROI for your campaigns"
      >
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* View Mode Toggle */}
            <div className="card">
              <h3 className="mb-4 text-lg font-semibold text-slate-900">
                Analytics View
              </h3>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setViewMode("all");
                    setCampaignId("");
                    setResults(null);
                  }}
                  variant={viewMode === "all" ? "default" : "outline"}
                  className="flex-1"
                >
                  📊 All Posts
                </Button>
                <Button
                  onClick={() => {
                    setViewMode("campaign");
                    setResults(null);
                  }}
                  variant={viewMode === "campaign" ? "default" : "outline"}
                  className="flex-1"
                >
                  🎯 Campaigns
                </Button>
              </div>
            </div>

            {/* Campaign Selection - Only show in campaign mode */}
            {viewMode === "campaign" && (
              <div className="card">
                <h3 className="mb-4 text-lg font-semibold text-slate-900">
                  Select Campaign
                </h3>
                {loadingList ? (
                  <p className="text-sm text-slate-600">Loading campaigns...</p>
                ) : campaigns.length === 0 ? (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm text-amber-800">
                      No campaigns found. Create a campaign first to view
                      analytics.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {campaigns.map((camp) => (
                      <div
                        key={camp.id}
                        className={cn(
                          "rounded-lg border p-4 cursor-pointer transition-all",
                          campaignId === camp.id
                            ? "border-brand-500 bg-brand-50"
                            : "border-slate-200 bg-white hover:border-brand-300 hover:bg-slate-50"
                        )}
                        onClick={() => {
                          setCampaignId(camp.id);
                          setResults(null);
                        }}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold text-slate-900">
                              {camp.name}
                            </h4>
                            <p className="mt-1 text-xs text-slate-600">
                              {camp.platform} • {camp.tone}
                            </p>
                            <p className="mt-2 text-xs font-mono text-slate-500">
                              ID: {camp.id}
                            </p>
                          </div>
                          {campaignId === camp.id && (
                            <div className="h-2 w-2 rounded-full bg-brand-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {campaignId && (
                  <div className="mt-4 flex gap-2">
                    <Button
                      onClick={handleFetch}
                      disabled={loading}
                      className="flex-1"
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
                          Loading...
                        </>
                      ) : (
                        "View Analytics"
                      )}
                    </Button>
                    <Button
                      onClick={() => handleOpenAnalyticsModal()}
                      variant="outline"
                      className="flex-1"
                    >
                      📥 Track New Post
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* All Posts Summary - Show in all mode */}
            {viewMode === "all" && (
              <div className="card">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900">
                    All Posts Overview
                  </h3>
                  <Button
                    onClick={() => handleOpenAnalyticsModal()}
                    variant="outline"
                    size="sm"
                  >
                    📥 Track New Post
                  </Button>
                </div>
                {results && (
                  <>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                      <div className="rounded-lg border border-slate-200 bg-white p-4">
                        <p className="text-xs text-slate-600">Total Posts</p>
                        <p className="mt-1 text-2xl font-bold text-slate-900">
                          {results.total_posts || 0}
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-white p-4">
                        <p className="text-xs text-slate-600">Total Likes</p>
                        <p className="mt-1 text-2xl font-bold text-slate-900">
                          {results.total_likes || 0}
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-white p-4">
                        <p className="text-xs text-slate-600">Total Shares</p>
                        <p className="mt-1 text-2xl font-bold text-slate-900">
                          {results.total_shares || 0}
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-white p-4">
                        <p className="text-xs text-slate-600">
                          Engagement Rate
                        </p>
                        <p className="mt-1 text-2xl font-bold text-slate-900">
                          {results.avg_engagement_rate?.toFixed(1) || "0.0"}%
                        </p>
                      </div>
                    </div>
                    {results.by_platform &&
                      Object.keys(results.by_platform).length > 0 && (
                        <div className="mt-4">
                          <h4 className="mb-2 text-sm font-semibold text-slate-700">
                            By Platform
                          </h4>
                          <div className="space-y-2">
                            {Object.entries(results.by_platform).map(
                              ([platform, data]: [string, any]) => (
                                <div
                                  key={platform}
                                  className="rounded-lg border border-slate-200 bg-white p-3"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-semibold capitalize text-slate-900">
                                      {platform}
                                    </span>
                                    <span className="text-sm text-slate-600">
                                      {data.posts} posts
                                    </span>
                                  </div>
                                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                                    <div>
                                      <span className="text-slate-500">
                                        Likes:
                                      </span>{" "}
                                      <span className="font-semibold">
                                        {data.likes}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="text-slate-500">
                                        Shares:
                                      </span>{" "}
                                      <span className="font-semibold">
                                        {data.shares}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="text-slate-500">
                                        Comments:
                                      </span>{" "}
                                      <span className="font-semibold">
                                        {data.comments}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      )}
                  </>
                )}
                {!results && loading && (
                  <div className="flex items-center justify-center py-8">
                    <svg
                      className="mr-2 h-5 w-5 animate-spin"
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
                    <span className="text-sm text-slate-600">
                      Loading analytics...
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Analytics Results with Charts */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* Analytics Charts - Show for both modes */}
            {results && viewMode === "campaign" && (
              <>
                {/* Show explanation if no data */}
                {results.total_posts === 0 ? (
                  <div className="card rounded-lg border border-amber-200 bg-amber-50 p-6">
                    <div className="mb-4 text-center">
                      <div className="mx-auto mb-3 text-5xl">📊</div>
                      <h3 className="text-lg font-semibold text-amber-900">
                        No Analytics Data Yet
                      </h3>
                    </div>
                    <p className="mb-4 text-center text-sm text-amber-800">
                      This campaign has no tracked posts. Analytics data comes
                      from the{" "}
                      <code className="rounded bg-amber-100 px-1 py-0.5 text-xs">
                        post_metrics
                      </code>{" "}
                      table, which is populated when you track posts.
                    </p>
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-amber-900">
                        To get engagement data:
                      </p>
                      <ol className="ml-4 list-decimal space-y-2 text-sm text-amber-800">
                        <li>
                          <strong>Click "Track New Post"</strong> button above
                        </li>
                        <li>
                          <strong>Paste your social media post URL</strong>{" "}
                          (LinkedIn, Twitter/X, or Instagram)
                        </li>
                        <li>
                          The system will <strong>automatically extract</strong>{" "}
                          platform and post ID
                        </li>
                        <li>
                          <strong>Metrics will be fetched</strong> (when API
                          integrations are configured) or you can enter them
                          manually
                        </li>
                        <li>
                          <strong>Click "View Analytics"</strong> again to see
                          the calculated engagement rate and charts
                        </li>
                      </ol>
                      <div className="mt-4 rounded-lg bg-white p-3">
                        <p className="text-xs font-semibold text-amber-900">
                          Engagement Rate Formula:
                        </p>
                        <p className="mt-1 text-xs text-amber-800">
                          <code className="rounded bg-amber-100 px-1 py-0.5">
                            (Likes + Shares + Comments) ÷ Reach × 100
                          </code>
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <AnalyticsCharts data={results} />
                )}
              </>
            )}

            {/* Charts for All Posts view */}
            {results && viewMode === "all" && results.total_posts > 0 && (
              <AnalyticsCharts data={results} />
            )}

            {!results && !loading && viewMode === "campaign" && campaignId && (
              <div className="card flex flex-col items-center justify-center py-12">
                <div className="mb-4 text-5xl">📊</div>
                <p className="text-sm text-slate-600">
                  Click "View Analytics" to see results for this campaign
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Track posts using the "Track New Post" button to populate
                  analytics
                </p>
              </div>
            )}

            {!results && !loading && viewMode === "campaign" && !campaignId && (
              <div className="card flex flex-col items-center justify-center py-12">
                <div className="mb-4 text-5xl">📊</div>
                <p className="text-sm text-slate-600">
                  Select a campaign above to view analytics
                </p>
              </div>
            )}

            {!results && !loading && viewMode === "all" && (
              <div className="card flex flex-col items-center justify-center py-12">
                <div className="mb-4 text-5xl">📊</div>
                <p className="text-sm text-slate-600">
                  Loading all posts analytics...
                </p>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <AnalyticsGuide campaignId={campaignId} />
          </div>
        </div>
      </PageShell>
    </ProtectedRoute>
  );
}
