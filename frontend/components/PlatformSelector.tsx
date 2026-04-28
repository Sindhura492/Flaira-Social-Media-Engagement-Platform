"use client";

import { cn } from "../lib/utils";

type Platform = "linkedin" | "twitter" | "instagram";

interface PlatformSelectorProps {
  value: Platform;
  onChange: (platform: Platform) => void;
}

const platforms: { id: Platform; name: string; icon: string; color: string }[] = [
  { id: "linkedin", name: "LinkedIn", icon: "💼", color: "bg-blue-500" },
  { id: "twitter", name: "X (Twitter)", icon: "🐦", color: "bg-black" },
  { id: "instagram", name: "Instagram", icon: "📸", color: "bg-gradient-to-r from-purple-500 to-pink-500" },
];

export function PlatformSelector({ value, onChange }: PlatformSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {platforms.map((platform) => (
        <button
          key={platform.id}
          type="button"
          onClick={() => onChange(platform.id)}
          className={cn(
            "relative flex flex-col items-center justify-center gap-2 rounded-xl border-2 p-4 transition-all duration-200",
            "hover:scale-105 hover:shadow-md",
            value === platform.id
              ? "border-brand-500 bg-brand-50 shadow-md"
              : "border-slate-200 bg-white hover:border-slate-300"
          )}
        >
          <div className={cn(
            "flex h-12 w-12 items-center justify-center rounded-full text-2xl",
            value === platform.id ? platform.color : "bg-slate-100"
          )}>
            {platform.icon}
          </div>
          <span className={cn(
            "text-sm font-medium",
            value === platform.id ? "text-brand-700" : "text-slate-600"
          )}>
            {platform.name}
          </span>
          {value === platform.id && (
            <div className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-brand-500 flex items-center justify-center">
              <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          )}
        </button>
      ))}
    </div>
  );
}

