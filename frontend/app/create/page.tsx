"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { PageShell } from "../../components/PageShell";
import { Button } from "../../components/ui/button";
import { useGenerate, useRagEmbed } from "../../lib/hooks";
import { AgentTimeline } from "../../components/AgentTimeline";
import { PlatformSelector } from "../../components/PlatformSelector";
import { ToneSelector } from "../../components/ToneSelector";
import { Select } from "../../components/ui/select";
import { useAuth } from "../../contexts/AuthContext";
import { ProtectedRoute } from "../../components/ProtectedRoute";
import { cn } from "../../lib/utils";
import { campaignsApi } from "../../lib/api/campaigns";
import type { GenerateResponse } from "../../lib/types";

type Platform = "linkedin" | "twitter" | "instagram";

const PLATFORM_LIMITS = {
  linkedin: { max: 3000, recommended: 150 },
  twitter: { max: 280, recommended: 240 },
  instagram: { max: 2200, recommended: 150 },
};

export default function CreatePage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [platform, setPlatform] = useState<Platform>("linkedin");
  const [includeCta, setIncludeCta] = useState(true);
  const [styleSample, setStyleSample] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [campaignId, setCampaignId] = useState<string | null>(null);
  const [campaign, setCampaign] = useState<any>(null);
  const [loadingCampaign, setLoadingCampaign] = useState(false);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loadingCampaignsList, setLoadingCampaignsList] = useState(false);

  const generate = useGenerate();
  const ragEmbed = useRagEmbed();

  // Load campaign if campaignId is in URL
  useEffect(() => {
    const campaignIdParam = searchParams.get("campaignId");
    if (campaignIdParam && user?.id) {
      setCampaignId(campaignIdParam);
      loadCampaign(campaignIdParam);
    }
  }, [searchParams, user?.id]);

  // Load campaigns list for dropdown
  useEffect(() => {
    if (user?.id && !campaignId) {
      loadCampaignsList();
    }
  }, [user?.id, campaignId]);

  const loadCampaignsList = async () => {
    if (!user?.id) return;
    setLoadingCampaignsList(true);
    try {
      const result = await campaignsApi.list(user.id);
      setCampaigns(result.campaigns || []);
    } catch (e: any) {
      console.error("Failed to load campaigns:", e);
    } finally {
      setLoadingCampaignsList(false);
    }
  };

  const loadCampaign = async (id: string) => {
    if (!user?.id) return;
    setLoadingCampaign(true);
    try {
      const result = await campaignsApi.list(user.id);
      const foundCampaign = result.campaigns?.find((c: any) => c.id === id);
      if (foundCampaign) {
        setCampaign(foundCampaign);
        setPlatform(foundCampaign.platform as Platform);
        setTone(foundCampaign.tone);
      }
    } catch (e: any) {
      console.error("Failed to load campaign:", e);
    } finally {
      setLoadingCampaign(false);
    }
  };

  const handleGenerate = () => {
    if (!topic.trim() || !user?.id) return;
    generate.mutate(
      {
        user_id: user.id,
        topic,
        tone,
        platform,
        include_cta: includeCta,
        campaign_id: campaignId || undefined,
      },
      {
        onSuccess: () => {
          // Clear the topic field after successful generation
          setTopic("");
          // If created from campaign, navigate back to campaigns page
          if (campaignId) {
            setTimeout(() => {
              router.push("/campaigns");
            }, 2000);
          }
        },
      }
    );
  };

  const handleEmbed = () => {
    if (!styleSample.trim() || !user?.id) return;
    ragEmbed.mutate(
      {
        user_id: user.id,
        content: styleSample,
        source: "voice",
      },
      {
        onSuccess: () => {
          // Clear the style sample field after successful embedding
          setStyleSample("");
        },
      }
    );
  };

  const platformLimit = PLATFORM_LIMITS[platform];
  const generatedContent = generate.data as GenerateResponse | undefined;
  const fullContent = generatedContent
    ? `${generatedContent.draft}\n\n${generatedContent.hashtags || ""}`
    : "";
  const charCount = fullContent.length;

  if (!user) return null;

  return (
    <ProtectedRoute>
      <PageShell
        title={campaign ? `Create Post for ${campaign.name}` : "Create Content"}
        description={
          campaign
            ? `Generate a post for this campaign (${campaign.platform} • ${campaign.tone})`
            : "Generate platform-optimized social media posts with AI agents"
        }
      >
        {campaign && (
          <div className="mb-4 rounded-lg border border-brand-200 bg-brand-50 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-brand-900">
                  Campaign: {campaign.name}
                </p>
                <p className="mt-1 text-xs text-brand-700">
                  Platform: {campaign.platform} • Tone: {campaign.tone}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push("/campaigns")}
              >
                ← Back to Campaigns
              </Button>
            </div>
          </div>
        )}
        <div className="space-y-6">
          {/* Main Content Creation Section */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left Column: Input Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Platform Selector */}
              <div className="card">
                <label className="mb-4 block text-sm font-semibold text-slate-700">
                  Select Platform
                </label>
                <PlatformSelector value={platform} onChange={setPlatform} />
              </div>

              {/* Campaign Selection (only if not already set from URL) */}
              {!campaignId && (
                <div className="card">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Link to Campaign (Optional)
                  </label>
                  <select
                    value={campaignId || ""}
                    onChange={(e) => {
                      const selectedId = e.target.value;
                      setCampaignId(selectedId || null);
                      if (selectedId) {
                        loadCampaign(selectedId);
                      } else {
                        setCampaign(null);
                      }
                    }}
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  >
                    <option value="">Standalone Post (No Campaign)</option>
                    {loadingCampaignsList ? (
                      <option disabled>Loading campaigns...</option>
                    ) : (
                      campaigns.map((camp: any) => (
                        <option key={camp.id} value={camp.id}>
                          {camp.name} ({camp.platform} • {camp.tone})
                        </option>
                      ))
                    )}
                  </select>
                </div>
              )}

              {/* Topic Input */}
              <div className="card">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  What would you like to post about?
                </label>
                <textarea
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  rows={3}
                  placeholder="E.g., Share insights about AI productivity tools..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>

              {/* Tone and Options */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="card">
                  <ToneSelector
                    value={tone}
                    onChange={setTone}
                    platform={platform}
                  />
                </div>
                <div className="card">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Options
                  </label>
                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 p-3 transition hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={includeCta}
                      onChange={(e) => setIncludeCta(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                    />
                    <span className="text-sm text-slate-700">
                      Include Call-to-Action
                    </span>
                  </label>
                </div>
              </div>

              {/* Generate Button */}
              <div className="flex items-center gap-4">
                <Button
                  onClick={handleGenerate}
                  disabled={generate.isPending || !topic.trim()}
                  size="lg"
                  className="flex-1 shadow-lg transition-all hover:scale-[1.02] hover:shadow-xl"
                >
                  {generate.isPending ? (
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
                      Generating...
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
                      Generate Post
                    </>
                  )}
                </Button>
              </div>

              {/* Error Display */}
              {generate.error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                  <p className="text-sm font-medium text-red-800">
                    {(generate.error as Error).message}
                  </p>
                </div>
              )}

              {/* Generated Content Preview */}
              {generatedContent && (
                <div className="card space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-slate-900">
                      Generated Content
                    </h3>
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "text-xs font-medium px-2 py-1 rounded",
                          charCount > platformLimit.max
                            ? "bg-red-100 text-red-700"
                            : charCount > platformLimit.recommended
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-emerald-100 text-emerald-700"
                        )}
                      >
                        {charCount} / {platformLimit.max} chars
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowPreview(!showPreview)}
                      >
                        {showPreview ? "Hide" : "Preview"}
                      </Button>
                    </div>
                  </div>

                  {/* Draft Section */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-brand-500" />
                      <span className="text-sm font-semibold text-slate-700">
                        Post Content
                      </span>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <p className="whitespace-pre-wrap text-sm text-slate-800">
                        {generatedContent?.draft || ""}
                      </p>
                    </div>
                  </div>

                  {/* Hashtags Section */}
                  {generatedContent?.hashtags && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-purple-500" />
                        <span className="text-sm font-semibold text-slate-700">
                          Hashtags
                        </span>
                      </div>
                      <div className="rounded-lg border border-purple-200 bg-purple-50 p-4">
                        <p className="text-sm text-purple-800">
                          {generatedContent.hashtags}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Platform Preview */}
                  {showPreview && (
                    <div className="mt-4 rounded-lg border-2 border-slate-300 bg-white p-6 shadow-lg">
                      <div className="mb-4 flex items-center gap-3 border-b border-slate-200 pb-3">
                        <div
                          className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-full text-xl",
                            platform === "linkedin" && "bg-blue-500",
                            platform === "twitter" && "bg-black",
                            platform === "instagram" &&
                              "bg-gradient-to-r from-purple-500 to-pink-500"
                          )}
                        >
                          {platform === "linkedin" && "💼"}
                          {platform === "twitter" && "🐦"}
                          {platform === "instagram" && "📸"}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">
                            Your Brand
                          </p>
                          <p className="text-xs text-slate-500">Just now</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <p className="whitespace-pre-wrap text-slate-800">
                          {generatedContent?.draft || ""}
                        </p>
                        {generatedContent?.hashtags && (
                          <p className="text-sm text-blue-600">
                            {generatedContent.hashtags}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column: Style Learning */}
            <div className="space-y-6">
              <div className="card">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      Learn Your Style
                    </h3>
                    <p className="text-sm text-slate-600">
                      Paste your writing to train the AI
                    </p>
                  </div>
                </div>
                <textarea
                  className="mb-4 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  rows={12}
                  placeholder="Paste your previous posts, transcripts, or writing samples here..."
                  value={styleSample}
                  onChange={(e) => setStyleSample(e.target.value)}
                />
                <Button
                  variant="outline"
                  onClick={handleEmbed}
                  disabled={ragEmbed.isPending || !styleSample.trim()}
                  className="w-full"
                >
                  {ragEmbed.isPending ? (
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
                      Saving...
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
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      Save Style
                    </>
                  )}
                </Button>
                {ragEmbed.error && (
                  <p className="mt-2 text-sm text-red-600">
                    {(ragEmbed.error as Error).message}
                  </p>
                )}
                {ragEmbed.isSuccess && (
                  <div className="mt-2 flex items-center gap-2 rounded-lg bg-emerald-50 p-2">
                    <svg
                      className="h-4 w-4 text-emerald-600"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <p className="text-sm font-medium text-emerald-700">
                      Style saved successfully!
                    </p>
                  </div>
                )}
              </div>

              {/* Platform Info */}
              <div className="card bg-gradient-to-br from-brand-50 to-purple-50">
                <h4 className="mb-2 text-sm font-semibold text-slate-900">
                  Platform Guidelines
                </h4>
                <div className="space-y-2 text-xs text-slate-600">
                  <p>
                    <span className="font-medium">Max length:</span>{" "}
                    {platformLimit.max} characters
                  </p>
                  <p>
                    <span className="font-medium">Recommended:</span>{" "}
                    {platformLimit.recommended} characters
                  </p>
                  {platform === "linkedin" && (
                    <p className="mt-2 text-slate-700">
                      Professional tone works best. Use industry insights and
                      thought leadership.
                    </p>
                  )}
                  {platform === "twitter" && (
                    <p className="mt-2 text-slate-700">
                      Keep it concise and engaging. Use trending topics when
                      relevant.
                    </p>
                  )}
                  {platform === "instagram" && (
                    <p className="mt-2 text-slate-700">
                      Authentic and visual storytelling. Use emojis and hashtags
                      strategically.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Agent Timeline */}
          <AgentTimeline
            userId={user.id}
            topic={topic || "AI productivity tips"}
            tone={tone}
            platform={platform}
          />
        </div>
      </PageShell>
    </ProtectedRoute>
  );
}
