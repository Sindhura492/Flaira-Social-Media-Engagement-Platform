"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../lib/utils";
import { Logo } from "./Logo";

const links = [
  { href: "/features", label: "Features", icon: "⭐" },
  { href: "/create", label: "Create", icon: "✨" },
  { href: "/improve", label: "Improve", icon: "⚡" },
  { href: "/campaigns", label: "Campaigns", icon: "📢" },
  { href: "/engagement", label: "Engagement", icon: "💬" },
  { href: "/matching", label: "Voice Matching", icon: "🎯" },
  { href: "/library", label: "Library", icon: "📚" },
  { href: "/styles", label: "Styles", icon: "🎨" },
  { href: "/analytics", label: "Analytics", icon: "📊" },
  { href: "/automation", label: "Automation", icon: "🤖" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen w-72 border-r border-neutral-200 bg-white backdrop-blur-lg md:block overflow-y-auto">
      <div className="flex h-full flex-col p-6">
        {/* Logo/Brand Section */}
        <div className="mb-8">
          <Logo size="default" />
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-brand-600 text-white shadow-brand"
                    : "text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900"
                )}
              >
                <span
                  className={cn(
                    "text-lg transition-transform duration-200",
                    isActive ? "scale-110" : "group-hover:scale-110"
                  )}
                >
                  {link.icon}
                </span>
                <span className="flex-1">{link.label}</span>
                {isActive && (
                  <div className="h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
