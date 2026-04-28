"use client";

import { Button } from "./ui/button";

interface DraftModalProps {
  draft: {
    id: string;
    title?: string;
    content: string;
    status?: string;
    metadata?: any;
    created_at?: string;
  } | null;
  isOpen: boolean;
  onClose: () => void;
}

export function DraftModal({ draft, isOpen, onClose }: DraftModalProps) {
  if (!isOpen || !draft) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-lg bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {draft.title || "Draft Preview"}
            </h2>
            {draft.status && (
              <p className="mt-1 text-xs text-slate-500">
                Status: {draft.status}
              </p>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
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
        <div className="overflow-y-auto max-h-[calc(90vh-8rem)] px-6 py-4">
          <div className="prose prose-slate max-w-none">
            <div className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed">
              {draft.content}
            </div>
          </div>

          {/* Metadata */}
          {draft.metadata && Object.keys(draft.metadata).length > 0 && (
            <div className="mt-6 border-t border-slate-200 pt-4">
              <h3 className="text-sm font-semibold text-slate-900 mb-2">
                Metadata
              </h3>
              <div className="space-y-2 text-xs">
                {draft.metadata.hashtags && (
                  <div>
                    <span className="font-medium text-slate-600">
                      Hashtags:{" "}
                    </span>
                    <span className="text-slate-700">
                      {draft.metadata.hashtags}
                    </span>
                  </div>
                )}
                {draft.metadata.platform && (
                  <div>
                    <span className="font-medium text-slate-600">
                      Platform:{" "}
                    </span>
                    <span className="text-slate-700">
                      {draft.metadata.platform}
                    </span>
                  </div>
                )}
                {draft.metadata.tone && (
                  <div>
                    <span className="font-medium text-slate-600">Tone: </span>
                    <span className="text-slate-700">
                      {draft.metadata.tone}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {draft.created_at && (
            <div className="mt-4 text-xs text-slate-500">
              Created: {new Date(draft.created_at).toLocaleString()}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <Button
            variant="outline"
            onClick={() => {
              navigator.clipboard.writeText(draft.content);
            }}
          >
            Copy Content
          </Button>
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}
