"use client";

import { PageShell } from "../../components/PageShell";
import { CommentGenerator } from "../../components/engagement/CommentGenerator";
import { ResponseGenerator } from "../../components/engagement/ResponseGenerator";
import { useAuth } from "../../contexts/AuthContext";
import { ProtectedRoute } from "../../components/ProtectedRoute";

export default function EngagementPage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <ProtectedRoute>
      <PageShell
        title="Smart Engagement"
        description="Generate authentic comments and responses that spark real connections"
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <CommentGenerator userId={user.id} />
          <ResponseGenerator userId={user.id} />
        </div>

        <div className="mt-6 card bg-gradient-to-br from-brand-50 to-purple-50">
          <h3 className="mb-3 text-lg font-semibold text-slate-900">
            💡 How Smart Engagement Works
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700">
                Smart Commenting
              </p>
              <ul className="space-y-1 text-xs text-slate-600">
                <li>• Context-aware comment generation</li>
                <li>• Matches your authentic voice</li>
                <li>• Encourages meaningful conversations</li>
                <li>• Platform-optimized responses</li>
              </ul>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-slate-700">
                Response Generation
              </p>
              <ul className="space-y-1 text-xs text-slate-600">
                <li>• Multiple response options</li>
                <li>• Tone-matched to your brand</li>
                <li>• Engagement-focused</li>
                <li>• Time-saving automation</li>
              </ul>
            </div>
          </div>
        </div>
      </PageShell>
    </ProtectedRoute>
  );
}

