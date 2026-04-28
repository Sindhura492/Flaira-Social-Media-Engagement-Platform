"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PageShell } from "../../components/PageShell";
import { Button } from "../../components/ui/button";
import { PlatformSelector } from "../../components/PlatformSelector";
import { ToneSelector } from "../../components/ToneSelector";
import { campaignsApi } from "../../lib/api/campaigns";
import { useAuth } from "../../contexts/AuthContext";
import { ProtectedRoute } from "../../components/ProtectedRoute";
import { api } from "../../lib/api";
import { cn } from "../../lib/utils";
import { ConfirmModal } from "../../components/ConfirmModal";

type Platform = "linkedin" | "twitter" | "instagram";

export default function CampaignsPage() {
  const { user } = useAuth();
  const [campaignName, setCampaignName] = useState("");
  const [platform, setPlatform] = useState<Platform>("linkedin");
  const [tone, setTone] = useState("professional");
  const [topics, setTopics] = useState("");
  const [loading, setLoading] = useState(false);
  const [campaign, setCampaign] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [deletingCampaignId, setDeletingCampaignId] = useState<string | null>(
    null
  );
  const [confirmCampaignId, setConfirmCampaignId] = useState<string | null>(
    null
  );
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    null
  );
  const [posts, setPosts] = useState<any[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [confirmPostId, setConfirmPostId] = useState<string | null>(null);
  const [postsCounts, setPostsCounts] = useState<Record<string, number>>({});
  const router = useRouter();

  useEffect(() => {
    if (user?.id) {
      loadCampaigns();
      // Load post counts for all campaigns
      loadAllPostCounts();
    }
  }, [user]);

  const loadAllPostCounts = async () => {
    if (!user?.id) return;
    try {
      const drafts = await api.listDrafts(user.id);
      const counts: Record<string, number> = {};
      (drafts as any[]).forEach((draft) => {
        const campaignId = draft.metadata?.campaign_id;
        if (campaignId) {
          counts[campaignId] = (counts[campaignId] || 0) + 1;
        }
      });
      setPostsCounts(counts);
    } catch (e) {
      console.error("Failed to load post counts:", e);
    }
  };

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

  const loadPosts = async (campaignId: string) => {
    if (!user?.id) return;
    setLoadingPosts(true);
    try {
      // Load drafts that have this campaign_id in metadata
      const drafts = await api.listDrafts(user.id);
      const campaignDrafts = (drafts as any[]).filter(
        (draft) => draft.metadata?.campaign_id === campaignId
      );
      setPosts(campaignDrafts);
      setPostsCounts((prev) => ({
        ...prev,
        [campaignId]: campaignDrafts.length,
      }));
      // Also refresh all counts
      await loadAllPostCounts();
    } catch (e) {
      console.error("Failed to load posts:", e);
      setPosts([]);
    } finally {
      setLoadingPosts(false);
    }
  };

  const handleCreate = async () => {
    if (!campaignName.trim() || !topics.trim() || !user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const topicList = topics
        .split("\n")
        .map((t) => t.trim())
        .filter(Boolean);
      const result = await campaignsApi.create({
        user_id: user.id,
        name: campaignName,
        platform,
        tone,
        topics: topicList,
        schedule: { frequency: "daily", time: "09:00" },
      });
      setCampaign(result);
      // Clear all form fields
      setCampaignName("");
      setTopics("");
      setPlatform("linkedin");
      setTone("professional");
      await loadCampaigns();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (campaignId: string) => {
    if (!campaignId) return;
    setDeletingCampaignId(campaignId);
    setError(null);
    try {
      await campaignsApi.delete(campaignId);
      await loadCampaigns();
      if (selectedCampaignId === campaignId) {
        setSelectedCampaignId(null);
        setPosts([]);
      }
    } catch (e: any) {
      setError(e.message || "Failed to delete campaign");
    } finally {
      setDeletingCampaignId(null);
      setConfirmCampaignId(null);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!postId) return;
    setDeletingPostId(postId);
    try {
      await api.deleteDraft(postId);
      if (selectedCampaignId) {
        await loadPosts(selectedCampaignId);
        await loadCampaigns();
      }
    } catch (e: any) {
      setError(e.message || "Failed to delete post");
    } finally {
      setDeletingPostId(null);
      setConfirmPostId(null);
    }
  };

  return (
    <ProtectedRoute>
      <ConfirmModal
        open={!!confirmCampaignId}
        title="Delete campaign?"
        description="This will delete the campaign and its posts. This action cannot be undone."
        destructive
        loading={!!deletingCampaignId}
        onConfirm={() => confirmCampaignId && handleDelete(confirmCampaignId)}
        onCancel={() => !deletingCampaignId && setConfirmCampaignId(null)}
        confirmLabel={deletingCampaignId ? "Deleting..." : "Delete campaign"}
      />
      <ConfirmModal
        open={!!confirmPostId}
        title="Delete campaign post?"
        description="This will remove the post from the campaign."
        destructive
        loading={!!deletingPostId}
        onConfirm={() => confirmPostId && handleDeletePost(confirmPostId)}
        onCancel={() => !deletingPostId && setConfirmPostId(null)}
        confirmLabel={deletingPostId ? "Deleting..." : "Delete post"}
      />
      <PageShell
        title="Campaign Management"
        description="Create and manage multi-post campaigns"
      >
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Existing Campaigns List */}
            <div className="card">
              <h3 className="mb-4 text-lg font-semibold text-slate-900">
                Your Campaigns
              </h3>
              {loadingList ? (
                <p className="text-sm text-slate-600">Loading campaigns...</p>
              ) : campaigns.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No campaigns yet. Create one below!
                </p>
              ) : (
                <div className="space-y-3">
                  {campaigns.map((camp) => (
                    <div
                      key={camp.id}
                      className="rounded-lg border border-slate-200 bg-white p-4 hover:border-brand-300 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-slate-900">
                            {camp.name}
                          </h4>
                          <p className="mt-1 text-xs text-slate-600">
                            Platform: {camp.platform} • Tone: {camp.tone}
                          </p>
                          <p className="mt-1 text-xs text-slate-600">
                            Posts: {postsCounts[camp.id] ?? "—"}
                          </p>
                          <p className="mt-2 text-xs font-mono text-slate-500">
                            ID: {camp.id}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Created:{" "}
                            {new Date(camp.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="ml-4 flex items-center gap-2">
                          <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-700">
                            {camp.status}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedCampaignId(camp.id);
                              loadPosts(camp.id);
                            }}
                            className="text-xs text-brand-700 hover:text-brand-800 hover:bg-brand-50"
                          >
                            Manage
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmCampaignId(camp.id)}
                            disabled={deletingCampaignId === camp.id}
                            className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                            title="Delete campaign"
                          >
                            {deletingCampaignId === camp.id ? (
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
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {selectedCampaignId && (
              <div className="card">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      Manage Campaign Posts
                    </h3>
                    <p className="text-xs text-slate-600">
                      Campaign ID: {selectedCampaignId}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="card">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900">
                          Create Post for Campaign
                        </h4>
                        <p className="mt-1 text-xs text-slate-600">
                          Create a new post that will be saved to drafts with
                          this campaign ID
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={() =>
                        router.push(`/create?campaignId=${selectedCampaignId}`)
                      }
                      className="w-full"
                      size="lg"
                    >
                      ✨ Create New Post
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        selectedCampaignId && loadPosts(selectedCampaignId)
                      }
                      disabled={loadingPosts}
                      className="mt-2 w-full"
                    >
                      {loadingPosts ? "Loading..." : "🔄 Refresh Posts"}
                    </Button>
                  </div>

                  <div className="card">
                    <div className="mb-3 flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-slate-900">
                        Posts ({posts.length})
                      </h4>
                    </div>
                    {loadingPosts ? (
                      <p className="text-sm text-slate-600">Loading posts...</p>
                    ) : posts.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        No posts yet. Create one above.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {posts.map((post) => (
                          <div
                            key={post.id}
                            className="rounded-lg border border-slate-200 bg-white p-3"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex-1">
                                <p className="text-sm font-semibold text-slate-900">
                                  {post.title ||
                                    post.metadata?.topic ||
                                    "Untitled Post"}
                                </p>
                                <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                                  {post.content}
                                </p>
                                <p className="mt-1 text-[11px] text-slate-500">
                                  Created:{" "}
                                  {post.created_at
                                    ? new Date(post.created_at).toLocaleString()
                                    : "—"}
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setConfirmPostId(post.id)}
                                disabled={deletingPostId === post.id}
                                className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                {deletingPostId === post.id ? (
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
                                  "Delete"
                                )}
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Create New Campaign */}
            <div className="card">
              <h3 className="mb-4 text-lg font-semibold text-slate-900">
                Create New Campaign
              </h3>
              <div className="card">
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Campaign Name
                </label>
                <input
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="E.g., Q1 Product Launch Campaign"
                />
              </div>

              <div className="card">
                <label className="mb-4 block text-sm font-semibold text-slate-700">
                  Platform
                </label>
                <PlatformSelector value={platform} onChange={setPlatform} />
              </div>

              <div className="card">
                <ToneSelector
                  value={tone}
                  onChange={setTone}
                  platform={platform}
                />
              </div>

              <div className="card">
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Topics (one per line)
                </label>
                <textarea
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  rows={6}
                  value={topics}
                  onChange={(e) => setTopics(e.target.value)}
                  placeholder="Topic 1&#10;Topic 2&#10;Topic 3..."
                />
              </div>

              <Button
                onClick={handleCreate}
                disabled={loading || !campaignName.trim() || !topics.trim()}
                size="lg"
                className="w-full"
              >
                {loading ? "Creating Campaign..." : "Create Campaign"}
              </Button>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}

              {campaign && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-sm font-semibold text-emerald-900">
                    Campaign created successfully!
                  </p>
                  <p className="mt-1 text-xs text-emerald-700">
                    ID: {campaign.id || campaign.user_id}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="card bg-gradient-to-br from-brand-50 to-purple-50">
              <h4 className="mb-3 text-sm font-semibold text-slate-900">
                📊 Campaign Features
              </h4>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>Multi-post generation</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>Consistent brand voice</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>Automated scheduling</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>Performance tracking</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </PageShell>
    </ProtectedRoute>
  );
}
