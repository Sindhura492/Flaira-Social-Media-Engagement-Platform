"use client";

import { PageShell } from "../../components/PageShell";
import { Button } from "../../components/ui/button";
import Link from "next/link";

const features = [
  {
    id: "create",
    title: "AI Content Creation",
    icon: "✨",
    description:
      "Generate high-quality social media posts using our multi-agent AI system. Create content tailored for LinkedIn, Twitter, Instagram, and Facebook with platform-specific optimizations.",
    capabilities: [
      "Multi-agent orchestration (Style, Draft, Optimize, Hashtag agents)",
      "Platform-specific character limits and formatting",
      "15+ tone options (professional, casual, witty, inspirational, etc.)",
      "Real-time agent progress tracking via WebSocket",
      "Automatic style learning from your past content",
      "Smart hashtag generation optimized per platform",
    ],
    link: "/create",
  },
  {
    id: "improve",
    title: "Content Refinement",
    icon: "⚡",
    description:
      "Enhance existing drafts with AI-powered improvements. Refine tone, clarity, and engagement to maximize your content's impact.",
    capabilities: [
      "7 improvement goals (shorten, expand, simplify, formalize, casual, engaging, viral)",
      "Platform-specific optimization",
      "Style-aware refinement using your voice",
      "Character count optimization",
      "Engagement-focused enhancements",
      "One-click copy and reuse",
    ],
    link: "/improve",
  },
  {
    id: "campaigns",
    title: "Campaign Management",
    icon: "📢",
    description:
      "Create and manage multi-post campaigns with consistent brand voice. Schedule and coordinate content across multiple topics and platforms.",
    capabilities: [
      "Multi-post campaign creation",
      "Topic-based content generation",
      "Consistent brand voice across posts",
      "Campaign scheduling and automation",
      "Performance tracking per campaign",
      "Voice matching for authentic representation",
    ],
    link: "/campaigns",
  },
  {
    id: "engagement",
    title: "Smart Engagement Tools",
    icon: "💬",
    description:
      "Generate authentic comments and responses that spark real connections. Engage with your audience intelligently and authentically.",
    capabilities: [
      "Context-aware comment generation",
      "Multiple response options for incoming comments",
      "Tone-matched engagement (authentic, supportive, engaging)",
      "Platform-optimized response strategies",
      "Style-aware comment generation",
      "Time-saving automation for engagement",
    ],
    link: "/engagement",
  },
  {
    id: "matching",
    title: "Intelligent Voice Matching",
    icon: "🎯",
    description:
      "Find the perfect voices to tell your brand story authentically. Our AI analyzes voice profiles and matches them to your brand values and campaign requirements.",
    capabilities: [
      "Voice profile analysis and scoring",
      "Brand-voice alignment matching",
      "Campaign-specific voice recommendations",
      "Audience fit analysis",
      "Match reasoning and explanations",
      "Best use case recommendations",
    ],
    link: "/matching",
  },
  {
    id: "library",
    title: "Draft Library",
    icon: "📚",
    description:
      "Organize, manage, and access all your generated content in one place. Your complete content repository with search and management tools.",
    capabilities: [
      "Centralized draft storage",
      "Platform and status filtering",
      "Quick actions (copy, improve, delete)",
      "Metadata tracking (hashtags, tone, platform)",
      "Visual platform indicators",
      "Bulk management capabilities",
    ],
    link: "/library",
  },
  {
    id: "analytics",
    title: "Analytics & Results",
    icon: "📊",
    description:
      "Track performance metrics and ROI for all your content. Make data-driven decisions with comprehensive analytics and insights.",
    capabilities: [
      "Post performance tracking (likes, shares, comments, reach)",
      "Campaign-level analytics",
      "Engagement rate calculations",
      "ROI metrics and insights",
      "Historical performance data",
      "Export and reporting capabilities",
    ],
    link: "/analytics",
  },
  {
    id: "automation",
    title: "Content Automation",
    icon: "🤖",
    description:
      "Schedule automated content generation based on your preferences. Set it and forget it with intelligent scheduling and execution.",
    capabilities: [
      "Daily and weekly scheduling",
      "Timezone-aware job execution",
      "Topic seed configuration",
      "Platform and tone presets",
      "Automatic draft generation and storage",
      "Job logging and monitoring",
    ],
    link: "/automation",
  },
  {
    id: "rag",
    title: "Automatic Style Learning (RAG)",
    icon: "🧠",
    description:
      "Proprietary RAG pipeline automatically learns from your successful content. The system continuously improves by analyzing high-performing posts and your writing style.",
    capabilities: [
      "Automatic ingestion from successful posts",
      "Performance-based learning (engagement thresholds)",
      "Draft-based learning from approved content",
      "Scheduled RAG updates (daily/weekly)",
      "Campaign-based style learning",
      "Real-time style retrieval during generation",
      "Vector similarity search for style matching",
    ],
    link: null,
  },
  {
    id: "multi-agent",
    title: "Multi-Agent AI System",
    icon: "🤝",
    description:
      "Advanced LangGraph orchestration with specialized AI agents working together to create the perfect content. Each agent has a specific role in the content generation pipeline.",
    capabilities: [
      "StyleAgent: Retrieves your writing style via RAG",
      "DraftAgent: Creates structured content (hook, body, CTA)",
      "OptimizationAgent: Improves tone, virality, and clarity",
      "HashtagAgent: Generates platform-optimized hashtags",
      "State management and intermediate result passing",
      "Guardrails for safety and consistency",
      "Real-time streaming of agent progress",
    ],
    link: null,
  },
];

export default function FeaturesPage() {
  return (
    <PageShell
      title="FLAIRA Features"
      description="Complete AI-powered social media management platform"
    >
      {/* Hero Section */}
      <div className="mb-12 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-700 p-8 text-white shadow-brand-lg">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="mb-4 text-4xl font-bold">FLAIRA</h1>
          <p className="mb-4 text-xl font-semibold text-brand-100">
            Full-Service Social Media & Marketing Partner
          </p>
          <p className="mb-6 text-lg text-brand-200">
            Powered by proprietary AI technology and driven by results. Complete
            content lifecycle management with intelligent automation and
            data-driven insights.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              asChild
              variant="outline"
              className="bg-white text-brand-600 hover:bg-brand-50"
            >
              <Link href="/create">Start Creating</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="bg-white/10 text-white border-white/30 hover:bg-white/20"
            >
              <Link href="/library">View Library</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.id}
            className="group card hover:shadow-large transition-all duration-300"
          >
            <div className="mb-4 flex items-start gap-4">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-2xl shadow-brand">
                {feature.icon}
              </div>
              <div className="flex-1">
                <h3 className="mb-2 text-lg font-bold text-neutral-900">
                  {feature.title}
                </h3>
                <p className="mb-4 text-sm leading-relaxed text-neutral-600">
                  {feature.description}
                </p>
              </div>
            </div>

            <div className="mb-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Key Capabilities:
              </p>
              <ul className="space-y-1.5">
                {feature.capabilities.map((capability, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm text-neutral-700"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand-500" />
                    <span>{capability}</span>
                  </li>
                ))}
              </ul>
            </div>

            {feature.link && (
              <Button asChild variant="outline" className="w-full">
                <Link href={feature.link}>Explore {feature.title}</Link>
              </Button>
            )}
          </div>
        ))}
      </div>

      {/* Technical Highlights */}
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="card bg-gradient-to-br from-brand-50 to-accent-50 border-brand-200">
          <h3 className="mb-3 text-xl font-bold text-neutral-900">
            🚀 Powered by Advanced AI
          </h3>
          <ul className="space-y-2 text-sm text-neutral-700">
            <li className="flex items-start gap-2">
              <span className="mt-1.5">✓</span>
              <span>
                <strong>LangGraph Orchestration:</strong> Multi-agent workflows
                with state management
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5">✓</span>
              <span>
                <strong>RAG Pipeline:</strong> Automatic style learning from
                your content
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5">✓</span>
              <span>
                <strong>Vector Search:</strong> pgvector-powered similarity
                matching
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5">✓</span>
              <span>
                <strong>OpenAI Integration:</strong> GPT-4 for content
                generation
              </span>
            </li>
          </ul>
        </div>

        <div className="card bg-gradient-to-br from-success-50 to-brand-50 border-success-200">
          <h3 className="mb-3 text-xl font-bold text-neutral-900">
            💼 Enterprise Ready
          </h3>
          <ul className="space-y-2 text-sm text-neutral-700">
            <li className="flex items-start gap-2">
              <span className="mt-1.5">✓</span>
              <span>
                <strong>Scalable Architecture:</strong> Modular,
                production-ready codebase
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5">✓</span>
              <span>
                <strong>API-First Design:</strong> RESTful APIs with WebSocket
                support
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5">✓</span>
              <span>
                <strong>Real-time Updates:</strong> WebSocket streaming for live
                progress
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5">✓</span>
              <span>
                <strong>Secure & Reliable:</strong> API key authentication,
                error handling
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* CTA Section */}
      <div className="mt-12 rounded-2xl bg-gradient-to-r from-brand-600 to-accent-600 p-8 text-center text-white shadow-brand-lg">
        <h2 className="mb-4 text-3xl font-bold">
          Ready to Transform Your Social Media?
        </h2>
        <p className="mb-6 text-lg text-brand-100">
          Start creating engaging content with AI-powered assistance today.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Button
            asChild
            size="lg"
            className="bg-white text-brand-600 hover:bg-brand-50"
          >
            <Link href="/create">Get Started</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="bg-white/10 text-white border-white/30 hover:bg-white/20"
          >
            <Link href="/settings">Configure Settings</Link>
          </Button>
        </div>
      </div>
    </PageShell>
  );
}
