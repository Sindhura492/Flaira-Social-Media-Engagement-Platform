"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import { Select } from "../ui/select";
import { engagementApi } from "../../lib/api/engagement";
import { cn } from "../../lib/utils";

interface CommentGeneratorProps {
  userId: string;
  onCommentGenerated?: (comment: string) => void;
}

const TONE_OPTIONS = [
  { value: "authentic", label: "Authentic" },
  { value: "supportive", label: "Supportive" },
  { value: "engaging", label: "Engaging" },
  { value: "thoughtful", label: "Thoughtful" },
  { value: "conversational", label: "Conversational" },
];

export function CommentGenerator({
  userId,
  onCommentGenerated,
}: CommentGeneratorProps) {
  const [postContent, setPostContent] = useState("");
  const [context, setContext] = useState("");
  const [tone, setTone] = useState("authentic");
  const [loading, setLoading] = useState(false);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!postContent.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await engagementApi.generateComment({
        user_id: userId,
        post_content: postContent,
        context: context || undefined,
        tone,
      });
      setComment(result.comment);
      onCommentGenerated?.(result.comment);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">
          Generate Smart Comment
        </h3>
        <p className="text-sm text-slate-600">
          Create authentic, engaging comments that spark real connections
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Post Content
          </label>
          <textarea
            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            rows={4}
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
            placeholder="Paste the post you want to comment on..."
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Additional Context (Optional)
          </label>
          <input
            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="E.g., Author is a tech influencer, post is about AI..."
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Comment Tone
          </label>
          <Select value={tone} onChange={(e) => setTone(e.target.value)}>
            {TONE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>

        <Button
          onClick={handleGenerate}
          disabled={loading || !postContent.trim()}
          className="w-full"
        >
          {loading ? "Generating..." : "Generate Comment"}
        </Button>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {comment && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold text-emerald-900">
                Generated Comment
              </p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(comment);
                }}
              >
                Copy
              </Button>
            </div>
            <p className="text-sm leading-relaxed text-emerald-800">
              {comment}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

