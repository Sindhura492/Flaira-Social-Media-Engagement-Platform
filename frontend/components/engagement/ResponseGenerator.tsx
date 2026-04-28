"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import { Select } from "../ui/select";
import { engagementApi } from "../../lib/api/engagement";
import { cn } from "../../lib/utils";

interface ResponseGeneratorProps {
  userId: string;
  onResponseSelected?: (response: string) => void;
}

const RESPONSE_TYPES = [
  { value: "reply", label: "Reply" },
  { value: "thank", label: "Thank You" },
  { value: "question", label: "Ask Question" },
  { value: "engage", label: "Continue Conversation" },
];

export function ResponseGenerator({
  userId,
  onResponseSelected,
}: ResponseGeneratorProps) {
  const [originalPost, setOriginalPost] = useState("");
  const [incomingComment, setIncomingComment] = useState("");
  const [responseType, setResponseType] = useState("reply");
  const [loading, setLoading] = useState(false);
  const [responses, setResponses] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!originalPost.trim() || !incomingComment.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await engagementApi.generateResponses({
        user_id: userId,
        incoming_comment: incomingComment,
        original_post: originalPost,
        response_type: responseType,
      });
      setResponses(result.responses);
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
          Generate Response Options
        </h3>
        <p className="text-sm text-slate-600">
          Get multiple response options for incoming comments
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Your Original Post
          </label>
          <textarea
            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            rows={3}
            value={originalPost}
            onChange={(e) => setOriginalPost(e.target.value)}
            placeholder="Paste your original post..."
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Incoming Comment
          </label>
          <textarea
            className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm transition-all focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            rows={2}
            value={incomingComment}
            onChange={(e) => setIncomingComment(e.target.value)}
            placeholder="Paste the comment you received..."
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Response Type
          </label>
          <Select
            value={responseType}
            onChange={(e) => setResponseType(e.target.value)}
          >
            {RESPONSE_TYPES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>

        <Button
          onClick={handleGenerate}
          disabled={loading || !originalPost.trim() || !incomingComment.trim()}
          className="w-full"
        >
          {loading ? "Generating..." : "Generate Responses"}
        </Button>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        {responses.length > 0 && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-slate-700">
              Response Options:
            </p>
            {responses.map((response, idx) => (
              <div
                key={idx}
                className="group rounded-lg border border-slate-200 bg-white p-4 transition-all hover:border-brand-300 hover:shadow-md"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    Option {idx + 1}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(response);
                      }}
                    >
                      Copy
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        onResponseSelected?.(response);
                      }}
                    >
                      Use
                    </Button>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-slate-800">
                  {response}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

