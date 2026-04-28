"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import { matchingApi } from "../../lib/api/matching";
import { cn } from "../../lib/utils";

interface VoiceMatcherProps {
  userId: string;
}

export function VoiceMatcher({ userId }: VoiceMatcherProps) {
  const [brandTone, setBrandTone] = useState("professional");
  const [brandValues, setBrandValues] = useState("");
  const [campaignType, setCampaignType] = useState("awareness");
  const [targetAudience, setTargetAudience] = useState("");
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFindMatches = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await matchingApi.findMatches({
        brand_profile: {
          tone: brandTone,
          values: brandValues
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean),
        },
        campaign_requirements: {
          type: campaignType,
          audience: targetAudience,
        },
        top_k: 5,
      });
      const matches = result.matches || [];
      console.log("Voice Matching: Received matches:", matches);
      setMatches(matches);

      if (matches.length === 0) {
        setError(
          "No matching voices found. This could be because:\n" +
            "• No style samples have been created yet\n" +
            "• Style samples don't have valid embeddings\n" +
            "• No voices match your brand profile\n\n" +
            "Tip: Go to the 'Create' page and add style samples to enable voice matching."
        );
      }
    } catch (e: any) {
      console.error("Voice Matching Error:", e);
      setError(
        e.message || "Failed to find matching voices. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">
          Find Matching Voices
        </h3>
        <p className="text-sm text-slate-600">
          Discover voices that authentically represent your brand
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Brand Tone
          </label>
          <select
            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            value={brandTone}
            onChange={(e) => setBrandTone(e.target.value)}
          >
            <option value="professional">Professional</option>
            <option value="casual">Casual</option>
            <option value="inspirational">Inspirational</option>
            <option value="authentic">Authentic</option>
            <option value="trendy">Trendy</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Brand Values (comma-separated)
          </label>
          <input
            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            value={brandValues}
            onChange={(e) => setBrandValues(e.target.value)}
            placeholder="Innovation, Sustainability, Community..."
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Campaign Type
          </label>
          <select
            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            value={campaignType}
            onChange={(e) => setCampaignType(e.target.value)}
          >
            <option value="awareness">Brand Awareness</option>
            <option value="engagement">Engagement</option>
            <option value="conversion">Conversion</option>
            <option value="education">Education</option>
            <option value="storytelling">Storytelling</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Target Audience
          </label>
          <input
            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            placeholder="E.g., Tech professionals, Entrepreneurs..."
          />
        </div>

        <Button
          onClick={handleFindMatches}
          disabled={loading}
          className="w-full"
        >
          {loading ? "Finding Matches..." : "Find Matching Voices"}
        </Button>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3">
            <p className="whitespace-pre-line text-sm text-red-800">{error}</p>
          </div>
        )}

        {matches.length === 0 && !loading && !error && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-semibold text-amber-900">
              No matches found
            </p>
            <p className="mt-2 text-xs text-amber-800">
              This could be because:
            </p>
            <ul className="ml-4 mt-2 list-disc space-y-1 text-xs text-amber-700">
              <li>No style samples have been created yet</li>
              <li>Style samples don't have embeddings</li>
              <li>No voices match your brand profile</li>
            </ul>
            <p className="mt-3 text-xs text-amber-700">
              <strong>Tip:</strong> Go to the "Create" page and add style
              samples to enable voice matching.
            </p>
          </div>
        )}

        {matches.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-700">
              Matched Voices:
            </p>
            {matches.map((match, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 bg-white p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white",
                        match.match_score > 80
                          ? "bg-emerald-500"
                          : match.match_score > 60
                            ? "bg-yellow-500"
                            : "bg-slate-400"
                      )}
                    >
                      {match.match_score || 0}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        Voice {idx + 1}
                      </p>
                      <p className="text-xs text-slate-500">
                        {match.voice_id || "Voice ID"}
                      </p>
                    </div>
                  </div>
                </div>
                {match.reasoning && (
                  <p className="mb-2 text-xs text-slate-600">
                    {match.reasoning}
                  </p>
                )}
                {match.best_use_cases && (
                  <div>
                    <p className="mb-1 text-xs font-semibold text-slate-700">
                      Best For:
                    </p>
                    <p className="text-xs text-slate-600">
                      {Array.isArray(match.best_use_cases)
                        ? match.best_use_cases.join(", ")
                        : match.best_use_cases}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
