"use client";

import { PageShell } from "../../components/PageShell";
import { VoiceMatcher } from "../../components/matching/VoiceMatcher";
import { useAuth } from "../../contexts/AuthContext";
import { ProtectedRoute } from "../../components/ProtectedRoute";

export default function MatchingPage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <ProtectedRoute>
      <PageShell
        title="Voice Matching"
        description="Find the right voices to tell your story authentically"
      >
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <VoiceMatcher userId={user.id} />
          </div>
          <div className="space-y-6">
            <div className="card bg-gradient-to-br from-brand-50 to-purple-50">
              <h4 className="mb-3 text-sm font-semibold text-slate-900">
                🎯 How It Works
              </h4>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>
                    AI analyzes brand profile and campaign requirements
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>
                    Matches voices based on tone, values, and audience fit
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">•</span>
                  <span>
                    Provides match scores and reasoning for each voice
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </PageShell>
    </ProtectedRoute>
  );
}

