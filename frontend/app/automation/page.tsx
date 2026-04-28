"use client";

import { useState, useEffect } from "react";
import { PageShell } from "../../components/PageShell";
import { Button } from "../../components/ui/button";
import { useAutomationCreate } from "../../lib/hooks";
import { PlatformSelector } from "../../components/PlatformSelector";
import { ToneSelector } from "../../components/ToneSelector";
import { useAuth } from "../../contexts/AuthContext";
import { ProtectedRoute } from "../../components/ProtectedRoute";
import { automationApi } from "../../lib/api/automation";
import { cn } from "../../lib/utils";
import { ConfirmModal } from "../../components/ConfirmModal";

type Platform = "linkedin" | "twitter" | "instagram";

const TIMEZONE_OPTIONS = [
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Australia/Sydney",
];

export default function AutomationPage() {
  const { user } = useAuth();
  const [platform, setPlatform] = useState<Platform>("linkedin");
  const [tone, setTone] = useState("professional");
  const [topicSeed, setTopicSeed] = useState("AI news");
  const [hour, setHour] = useState(9);
  const [minute, setMinute] = useState(0);
  const [timezone, setTimezone] = useState("UTC");
  const [campaignId, setCampaignId] = useState<string>("");
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);
  const [automations, setAutomations] = useState<any[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [runningJobId, setRunningJobId] = useState<string | null>(null);
  const [deletingJobId, setDeletingJobId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const createAutomation = useAutomationCreate();

  useEffect(() => {
    if (user?.id) {
      loadAutomations();
      loadCampaigns();
    }
  }, [user?.id]); // Only depend on user.id, not the whole user object

  const loadCampaigns = async () => {
    if (!user?.id) return;
    setLoadingCampaigns(true);
    try {
      const { campaignsApi } = await import("../../lib/api/campaigns");
      const result = await campaignsApi.list(user.id);
      setCampaigns(result.campaigns || []);
    } catch (e: any) {
      console.error("Failed to load campaigns:", e);
    } finally {
      setLoadingCampaigns(false);
    }
  };

  const loadAutomations = async () => {
    if (!user?.id) return;
    setLoadingList(true);
    setError(null);
    try {
      const result = await automationApi.list(user.id);
      console.log("Automation: Loaded automations:", result);
      console.log("Automation: User ID used:", user.id);
      // Ensure we have an array
      const automationList = Array.isArray(result.automations)
        ? result.automations
        : Array.isArray(result)
          ? result
          : [];
      console.log("Automation: Processed list:", automationList);
      setAutomations(automationList);
    } catch (e: any) {
      console.error("Failed to load automations:", e);
      console.error("Error details:", {
        message: e.message,
        stack: e.stack,
        response: e.response,
      });
      setError(e.message || "Failed to load automations");
      setAutomations([]); // Reset on error
    } finally {
      setLoadingList(false);
    }
  };

  const handleCreate = () => {
    if (!user?.id) return;
    createAutomation.mutate(
      {
        user_id: user.id,
        platform,
        tone,
        topic_seed: topicSeed,
        hour,
        minute,
        timezone,
        campaign_id: campaignId || undefined,
      },
      {
        onSuccess: async (data) => {
          console.log("Automation: Created successfully:", data);
          setError(null);
          setSuccessMessage(
            "Automation created successfully! Refreshing list..."
          );
          // Clear form fields
          setTopicSeed("AI news");
          setHour(9);
          setMinute(0);
          setTimezone("UTC");
          setCampaignId("");
          // Wait a bit for the database to be updated, then reload
          setTimeout(async () => {
            await loadAutomations();
            setSuccessMessage(null);
          }, 500);
        },
        onError: (error) => {
          console.error("Automation: Create error:", error);
          setError((error as Error).message || "Failed to create automation");
          setSuccessMessage(null);
        },
      }
    );
  };

  const handleRunNow = async (jobId: string) => {
    if (!jobId) return;
    setRunningJobId(jobId);
    setError(null);
    try {
      const result = await automationApi.runNow(jobId);
      console.log("Automation: Run now result:", result);
      setSuccessMessage(
        "✅ Draft created successfully! Check your library to see it."
      );
      // Clear message after 5 seconds
      setTimeout(() => {
        setSuccessMessage(null);
      }, 5000);
    } catch (e: any) {
      console.error("Failed to run automation:", e);
      setError(e.message || "Failed to run automation");
    } finally {
      setRunningJobId(null);
    }
  };

  const handleDelete = async (jobId: string) => {
    if (!jobId) return;
    setDeletingJobId(jobId);
    setError(null);
    try {
      await automationApi.delete(jobId);
      setSuccessMessage("Automation deleted successfully!");
      await loadAutomations();
      setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    } catch (e: any) {
      console.error("Failed to delete automation:", e);
      setError(e.message || "Failed to delete automation");
    } finally {
      setDeletingJobId(null);
      setConfirmDeleteId(null);
    }
  };

  return (
    <ProtectedRoute>
      <ConfirmModal
        open={!!confirmDeleteId}
        title="Delete automation?"
        description="This will remove the automation job. This action cannot be undone."
        destructive
        loading={!!deletingJobId}
        onConfirm={() => confirmDeleteId && handleDelete(confirmDeleteId)}
        onCancel={() => !deletingJobId && setConfirmDeleteId(null)}
        confirmLabel={deletingJobId ? "Deleting..." : "Delete"}
      />
      <PageShell
        title="Automation"
        description="Schedule automated content generation"
      >
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Existing Automations List */}
            <div className="card">
              <h3 className="mb-4 text-lg font-semibold text-slate-900">
                Your Automations
              </h3>
              <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
                <p className="text-xs text-blue-800">
                  💡 <strong>Tip:</strong> Automations run at their scheduled
                  time. Use "▶ Run Now" to test and create a draft immediately!
                </p>
              </div>
              {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              )}
              {successMessage && (
                <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                  <p className="text-sm text-emerald-800">{successMessage}</p>
                </div>
              )}
              {loadingList ? (
                <p className="text-sm text-slate-600">Loading automations...</p>
              ) : automations.length === 0 ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm text-amber-800">
                    No automations yet. Create one below!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {automations.map((auto) => {
                    if (!auto || !auto.id) {
                      console.warn("Invalid automation item:", auto);
                      return null;
                    }
                    return (
                      <div
                        key={auto.id}
                        className="rounded-lg border border-slate-200 bg-white p-4 hover:border-brand-300 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold text-slate-900">
                              {auto.platform || "Unknown"} •{" "}
                              {auto.tone || "Unknown"}
                            </h4>
                            <p className="mt-1 text-xs text-slate-600">
                              Topic: {auto.topic_seed || "N/A"}
                            </p>
                            <p className="mt-1 text-xs text-slate-600">
                              Schedule:{" "}
                              {String(auto.hour || 0).padStart(2, "0")}:
                              {String(auto.minute || 0).padStart(2, "0")} (
                              {auto.timezone || "UTC"})
                            </p>
                            <p className="mt-2 text-xs font-mono text-slate-500">
                              ID: {auto.id}
                            </p>
                            {auto.created_at && (
                              <p className="mt-1 text-xs text-slate-500">
                                Created:{" "}
                                {new Date(auto.created_at).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                          <div className="ml-4 flex flex-col gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRunNow(auto.id)}
                              disabled={runningJobId === auto.id}
                              className="text-xs"
                            >
                              {runningJobId === auto.id ? (
                                <>
                                  <svg
                                    className="mr-1 h-3 w-3 animate-spin"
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
                                  Running...
                                </>
                              ) : (
                                "▶ Run Now"
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                            onClick={() => setConfirmDeleteId(auto.id)}
                              disabled={
                                deletingJobId === auto.id ||
                                runningJobId === auto.id
                              }
                              className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 disabled:opacity-50"
                            >
                              {deletingJobId === auto.id ? (
                                <>
                                  <svg
                                    className="mr-1 h-3 w-3 animate-spin"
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
                                  Deleting...
                                </>
                              ) : (
                                "🗑️ Delete"
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Create New Automation */}
            <div className="card">
              <h3 className="mb-4 text-lg font-semibold text-slate-900">
                Create New Automation
              </h3>

              {/* Platform Selection */}
              <div className="mb-4">
                <label className="mb-4 block text-sm font-semibold text-slate-700">
                  Select Platform
                </label>
                <PlatformSelector value={platform} onChange={setPlatform} />
              </div>

              {/* Tone Selection */}
              <div className="mb-4">
                <ToneSelector
                  value={tone}
                  onChange={setTone}
                  platform={platform}
                />
              </div>

              {/* Campaign Selection */}
              <div className="mb-4">
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Link to Campaign (Optional)
                </label>
                <select
                  value={campaignId}
                  onChange={(e) => {
                    setCampaignId(e.target.value);
                    // Auto-fill platform and tone from campaign
                    if (e.target.value) {
                      const selectedCampaign = campaigns.find(
                        (c) => c.id === e.target.value
                      );
                      if (selectedCampaign) {
                        setPlatform(selectedCampaign.platform as Platform);
                        setTone(selectedCampaign.tone);
                      }
                    }
                  }}
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="">No Campaign (Standalone)</option>
                  {loadingCampaigns ? (
                    <option disabled>Loading campaigns...</option>
                  ) : campaigns.length === 0 ? (
                    <option disabled>No campaigns available</option>
                  ) : (
                    campaigns.map((camp) => (
                      <option key={camp.id} value={camp.id}>
                        {camp.name} ({camp.platform} • {camp.tone})
                      </option>
                    ))
                  )}
                </select>
                <p className="mt-2 text-xs text-slate-500">
                  {campaignId
                    ? "Content will match the campaign's voice and context"
                    : "Select a campaign to ensure consistent voice across all generated content"}
                </p>
              </div>

              {/* Topic Seed */}
              <div className="mb-4">
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Topic Seed
                </label>
                <input
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  value={topicSeed}
                  onChange={(e) => setTopicSeed(e.target.value)}
                  placeholder="E.g., AI news, productivity tips, tech trends..."
                />
                <p className="mt-2 text-xs text-slate-500">
                  This will be used as a starting point for content generation
                </p>
              </div>

              {/* Schedule */}
              <div className="mb-4">
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Schedule Time
                </label>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      Hour (24h)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={23}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      value={hour}
                      onChange={(e) =>
                        setHour(parseInt(e.target.value, 10) || 0)
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      Minute
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={59}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      value={minute}
                      onChange={(e) =>
                        setMinute(parseInt(e.target.value, 10) || 0)
                      }
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-xs font-medium text-slate-600">
                      Timezone
                    </label>
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    >
                      {TIMEZONE_OPTIONS.map((tz) => (
                        <option key={tz} value={tz}>
                          {tz}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-4 rounded-lg bg-slate-50 p-3">
                  <p className="text-xs font-medium text-slate-700">
                    Scheduled for: {String(hour).padStart(2, "0")}:
                    {String(minute).padStart(2, "0")} ({timezone})
                  </p>
                </div>
              </div>

              {/* Create Button */}
              <Button
                onClick={handleCreate}
                disabled={createAutomation.isPending}
                size="lg"
                className="w-full shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl"
              >
                {createAutomation.isPending ? (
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
                    Creating...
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
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Create Automation
                  </>
                )}
              </Button>

              {/* Error/Success Messages */}
              {createAutomation.error && (
                <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4">
                  <p className="text-sm font-medium text-red-800">
                    {(createAutomation.error as Error).message}
                  </p>
                </div>
              )}
              {createAutomation.isSuccess && (
                <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                  <div className="flex items-center gap-2">
                    <svg
                      className="h-5 w-5 text-emerald-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <p className="text-sm font-medium text-emerald-800">
                      Automation created successfully!
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-6">
            <div className="card bg-gradient-to-br from-brand-50 to-purple-50">
              <h3 className="mb-3 text-lg font-semibold text-slate-900">
                How It Works
              </h3>
              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
                    1
                  </span>
                  <div>
                    <p className="font-medium">Job Scheduled</p>
                    <p className="text-xs text-slate-600">
                      Your automation is stored and scheduled via APScheduler
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
                    2
                  </span>
                  <div>
                    <p className="font-medium">Content Generated</p>
                    <p className="text-xs text-slate-600">
                      At trigger time, AI agents create content using your
                      settings
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
                    3
                  </span>
                  <div>
                    <p className="font-medium">Draft Saved</p>
                    <p className="text-xs text-slate-600">
                      Generated content is saved to your library automatically
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="card">
              <h4 className="mb-2 text-sm font-semibold text-slate-900">
                💡 Tips
              </h4>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>Choose a time when your audience is most active</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>Use specific topic seeds for better results</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>Check your library regularly for new drafts</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </PageShell>
    </ProtectedRoute>
  );
}
