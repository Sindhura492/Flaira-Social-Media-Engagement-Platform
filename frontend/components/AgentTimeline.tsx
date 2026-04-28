"use client";

import { useEffect, useMemo, useState } from "react";
import { connectAgentStatus } from "../lib/ws";
import { Button } from "./ui/button";
import { cn } from "../lib/utils";

type Event = { stage: string; data?: any; error?: string };

const stageIcons: Record<string, string> = {
  style: "🎨",
  draft: "✍️",
  optimize: "⚡",
  hashtags: "🏷️",
  done: "✅",
  error: "❌",
};

const stageLabels: Record<string, string> = {
  style: "Style Agent",
  draft: "Draft Agent",
  optimize: "Optimization Agent",
  hashtags: "Hashtag Agent",
  done: "Complete",
  error: "Error",
};

export function AgentTimeline({
  userId,
  topic,
  tone,
  platform,
}: {
  userId: string;
  topic: string;
  tone: string;
  platform: string;
}) {
  const [events, setEvents] = useState<Event[]>([]);
  const [wsState, setWsState] = useState<"idle" | "connecting" | "open" | "closed">(
    "idle"
  );

  useEffect(() => {
    return () => setEvents([]);
  }, [topic, tone, platform, userId]);

  const start = () => {
    setEvents([]);
    setWsState("connecting");
    const ws = connectAgentStatus({ user_id: userId, topic, tone, platform });
    ws.onopen = () => setWsState("open");
    ws.onmessage = (ev) => {
      const data = JSON.parse(ev.data);
      setEvents((prev) => [...prev, data]);
      if (data.stage === "done" || data.stage === "error") {
        setWsState("closed");
        ws.close();
      }
    };
    ws.onerror = () => setWsState("closed");
    ws.onclose = () => setWsState("closed");
  };

  const timeline = useMemo(
    () =>
      events.map((e, idx) => {
        const stage = e.stage;
        let detail = "";
        
        if (e.data) {
          if (e.data.hashtags) {
            detail = e.data.hashtags;
          } else if (e.data.body) {
            detail = e.data.body;
          } else if (e.data.hook) {
            detail = e.data.hook;
          } else if (e.data.style_samples) {
            detail = e.data.style_samples.join("\n\n");
          }
        }
        
        if (e.error) {
          detail = e.error;
        }
        
        return {
          id: idx,
          stage,
          label: stageLabels[stage] || stage,
          icon: stageIcons[stage] || "📝",
          detail,
          isComplete: stage === "done",
          isError: stage === "error",
        };
      }),
    [events]
  );

  const isRunning = wsState === "connecting" || wsState === "open";

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Agent Progress</h3>
          <p className="text-sm text-slate-600">
            Real-time view of AI agents working on your content
          </p>
        </div>
        <Button
          onClick={start}
          disabled={isRunning}
          className={cn(
            "transition-all",
            isRunning && "animate-pulse"
          )}
        >
          {wsState === "connecting" && (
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
              Starting...
            </>
          )}
          {wsState === "open" && (
            <>
              <div className="mr-2 h-2 w-2 animate-pulse rounded-full bg-white" />
              Running...
            </>
          )}
          {wsState === "idle" && "Start Live Generation"}
          {wsState === "closed" && timeline.length > 0 && "Restart"}
        </Button>
      </div>

      {timeline.length > 0 && (
        <div className="space-y-3">
          {timeline.map((item, idx) => (
            <div
              key={item.id}
              className={cn(
                "relative rounded-lg border-2 p-4 transition-all duration-300 animate-slide-up",
                item.isError
                  ? "border-red-200 bg-red-50"
                  : item.isComplete
                  ? "border-emerald-200 bg-emerald-50"
                  : "border-brand-200 bg-brand-50",
                idx === timeline.length - 1 && !item.isComplete && !item.isError && "ring-2 ring-brand-400"
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-xl transition-all",
                    item.isError
                      ? "bg-red-100"
                      : item.isComplete
                      ? "bg-emerald-100"
                      : "bg-brand-100"
                  )}
                >
                  {item.icon}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "font-semibold",
                        item.isError
                          ? "text-red-800"
                          : item.isComplete
                          ? "text-emerald-800"
                          : "text-brand-800"
                      )}
                    >
                      {item.label}
                    </span>
                    {item.isComplete && (
                      <span className="text-xs font-medium text-emerald-700">
                        ✓ Complete
                      </span>
                    )}
                    {item.isError && (
                      <span className="text-xs font-medium text-red-700">
                        ✗ Failed
                      </span>
                    )}
                    {!item.isComplete && !item.isError && idx === timeline.length - 1 && (
                      <span className="text-xs font-medium text-brand-700">
                        <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-brand-500" />
                        {" "}Processing...
                      </span>
                    )}
                  </div>
                  {item.detail && (
                    <div
                      className={cn(
                        "rounded-lg border p-3 text-sm",
                        item.isError
                          ? "border-red-200 bg-white"
                          : item.isComplete
                          ? "border-emerald-200 bg-white"
                          : "border-brand-200 bg-white"
                      )}
                    >
                      <p className="whitespace-pre-wrap text-slate-700">
                        {item.detail}
                      </p>
                    </div>
                  )}
                </div>
              </div>
              {idx < timeline.length - 1 && (
                <div className="absolute left-[29px] top-14 h-6 w-0.5 bg-slate-200" />
              )}
            </div>
          ))}
        </div>
      )}

      {timeline.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 py-12">
          <div className="mb-4 text-4xl">🤖</div>
          <p className="text-sm font-medium text-slate-600">
            Click "Start Live Generation" to watch AI agents work in real-time
          </p>
        </div>
      )}
    </div>
  );
}
