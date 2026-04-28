"use client";

export function Logo({ size = "default" }: { size?: "default" | "small" | "large" }) {
  const isSmall = size === "small";
  const isLarge = size === "large";
  
  return (
    <div className="flex items-center gap-3">
      {/* Logo Icon - Simple F letter */}
      <div
        className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-700 text-white shadow-brand transition-transform hover:scale-105 ${
          isSmall ? "h-10 w-10 text-lg" : isLarge ? "h-16 w-16 text-3xl" : "h-12 w-12 text-xl"
        }`}
      >
        <span className="font-bold">F</span>
      </div>
      
      {/* Brand Name */}
      <div>
        <div
          className={`font-bold tracking-tight text-neutral-900 ${
            isSmall ? "text-base" : isLarge ? "text-2xl" : "text-xl"
          }`}
        >
          FLAIRA
        </div>
        <p
          className={`font-medium text-neutral-500 ${
            isSmall ? "text-[10px]" : isLarge ? "text-sm" : "text-xs"
          }`}
        >
          Social Media Studio
        </p>
      </div>
    </div>
  );
}
