"use client";

interface AnalyticsGuideProps {
  campaignId?: string;
}

export function AnalyticsGuide({ campaignId }: AnalyticsGuideProps) {
  return (
    <div className="space-y-4">
      <div className="card bg-gradient-to-br from-blue-50 to-indigo-50">
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          📊 How Analytics Works
        </h3>
        <div className="space-y-3 text-xs text-slate-700">
          <div>
            <p className="font-semibold text-slate-900">
              Step 1: Track Your Posts
            </p>
            <p className="mt-1">
              Click "Track New Post" and paste your social media post URL. The
              system will:
            </p>
            <ul className="ml-4 mt-1 list-disc space-y-1">
              <li>Extract platform and post ID from the URL</li>
              <li>
                Attempt to fetch metrics automatically (when API integrations
                are configured)
              </li>
              <li>Store the metrics in the database linked to your campaign</li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-slate-900">
              Step 2: View Analytics
            </p>
            <p className="mt-1">
              After tracking posts, click "View Analytics" to see:
            </p>
            <ul className="ml-4 mt-1 list-disc space-y-1">
              <li>Total engagement (likes + shares + comments)</li>
              <li>Total reach (number of people who saw the post)</li>
              <li>Engagement rate (engagement ÷ reach × 100)</li>
              <li>Visual charts and breakdowns</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="card bg-gradient-to-br from-emerald-50 to-teal-50">
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          📈 Engagement Rate Calculation
        </h3>
        <div className="space-y-2 text-xs text-slate-700">
          <div className="rounded-lg bg-white p-3">
            <p className="font-semibold text-slate-900">Formula:</p>
            <p className="mt-1 font-mono text-sm">
              Engagement Rate = (Total Engagement ÷ Total Reach) × 100
            </p>
          </div>
          <div className="space-y-1">
            <p>
              <strong>Total Engagement</strong> = Likes + Shares + Comments
            </p>
            <p>
              <strong>Total Reach</strong> = Number of unique people who saw
              your posts
            </p>
            <p>
              <strong>Engagement Rate</strong> = Percentage showing how engaging
              your content is
            </p>
          </div>
          <div className="mt-3 rounded-lg bg-white p-3">
            <p className="font-semibold text-slate-900">Example:</p>
            <p className="mt-1">
              If a post gets 100 likes, 20 shares, 10 comments (130 total
              engagement) and reaches 1,000 people:
            </p>
            <p className="mt-1 font-mono text-sm">
              Engagement Rate = (130 ÷ 1,000) × 100 = 13%
            </p>
          </div>
        </div>
      </div>

      <div className="card bg-gradient-to-br from-amber-50 to-orange-50">
        <h3 className="mb-3 text-sm font-semibold text-slate-900">
          🔄 Current Workflow
        </h3>
        <div className="space-y-2 text-xs text-slate-700">
          <p>
            <strong>Right now:</strong> You need to manually track each post by
            pasting its URL.
          </p>
          <p>
            <strong>Future enhancement:</strong> When API integrations are
            configured (LinkedIn API, Twitter API, Instagram API), metrics will
            be automatically fetched from the URLs you provide.
          </p>
          <p className="mt-2 text-amber-800">
            💡 <strong>Tip:</strong> Track all your campaign posts to get
            comprehensive analytics for the entire campaign.
          </p>
        </div>
      </div>

      {!campaignId && (
        <div className="card rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs text-slate-600">
            Select a campaign above to start tracking posts and viewing
            analytics.
          </p>
        </div>
      )}
    </div>
  );
}
