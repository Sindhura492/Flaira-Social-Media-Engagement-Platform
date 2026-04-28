"use client";

import { useState } from "react";
import { api } from "../lib/api";
import clsx from "clsx";
import { Button } from "./ui/button";

type Draft = {
  id: string;
  content: string;
  title?: string;
  status: string;
};

type Props = {
  userId: string;
  onCreated: (draft: Draft) => void;
};

export function PostComposer({ userId, onCreated }: Props) {
  const [topic, setTopic] = useState("AI productivity tips");
  const [tone, setTone] = useState("concise");
  const [platform, setPlatform] = useState("twitter");
  const [includeCta, setIncludeCta] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const draft = await api.generate({
        user_id: userId,
        topic,
        tone,
        platform,
        include_cta: includeCta,
      });
      onCreated(draft);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Draft a post</h2>
        <Button onClick={handleGenerate} disabled={loading}>
          {loading ? "Generating..." : "Generate"}
        </Button>
      </div>
      <label className="block">
        <span className="text-sm text-slate-700">Topic</span>
        <input
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className="text-sm text-slate-700">Tone</span>
          <input
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="text-sm text-slate-700">Platform</span>
          <input
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
          />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={includeCta}
          onChange={(e) => setIncludeCta(e.target.checked)}
        />
        Include CTA
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

