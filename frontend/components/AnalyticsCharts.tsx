"use client";

interface AnalyticsChartsProps {
  data: {
    total_posts: number;
    total_likes: number;
    total_shares: number;
    total_comments: number;
    total_reach: number;
    avg_engagement_rate: number;
    posts?: Array<{
      post_id: string;
      metrics: {
        likes?: number;
        shares?: number;
        comments?: number;
        reach?: number;
      };
    }>;
  };
}

export function AnalyticsCharts({ data }: AnalyticsChartsProps) {
  // If no data, show empty state
  if (!data || data.total_posts === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6 text-center">
        <div className="mb-4 text-5xl">📊</div>
        <h3 className="mb-2 text-lg font-semibold text-slate-900">
          No Analytics Data
        </h3>
        <p className="text-sm text-slate-600">
          Track posts to see analytics and performance metrics here.
        </p>
      </div>
    );
  }

  const engagementData = [
    { name: "Likes", value: data.total_likes || 0, color: "bg-blue-500" },
    { name: "Shares", value: data.total_shares || 0, color: "bg-green-500" },
    { name: "Comments", value: data.total_comments || 0, color: "bg-purple-500" },
  ];

  const totalEngagement = engagementData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-600">Total Posts</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {data.total_posts || 0}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-600">Total Reach</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {data.total_reach?.toLocaleString() || 0}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-600">Total Engagement</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {totalEngagement.toLocaleString()}
          </p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-600">Avg Engagement Rate</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {data.avg_engagement_rate?.toFixed(2) || 0}%
          </p>
        </div>
      </div>

      {/* Engagement Pie Chart */}
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <h3 className="mb-4 text-lg font-semibold text-slate-900">
          Engagement Breakdown
        </h3>
        <div className="flex items-center justify-center">
          <div className="relative h-64 w-64">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              {totalEngagement > 0 ? (
                engagementData.map((item, index) => {
                  const previousSum = engagementData
                    .slice(0, index)
                    .reduce((sum, i) => sum + i.value, 0);
                  const percentage = (item.value / totalEngagement) * 100;
                  const offset = (previousSum / totalEngagement) * 100;
                  const circumference = 2 * Math.PI * 45;
                  const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
                  const strokeDashoffset = -(offset / 100) * circumference;

                  const colors = ["#3b82f6", "#10b981", "#a855f7"];
                  
                  return (
                    <circle
                      key={item.name}
                      cx="50"
                      cy="50"
                      r="45"
                      fill="none"
                      stroke={colors[index]}
                      strokeWidth="10"
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                    />
                  );
                })
              ) : (
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="10"
                />
              )}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-900">
                  {totalEngagement.toLocaleString()}
                </p>
                <p className="text-xs text-slate-600">Total</p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-center gap-6">
          {engagementData.map((item, index) => {
            const colors = ["#3b82f6", "#10b981", "#a855f7"];
            return (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: colors[index] }}
                />
                <span className="text-sm text-slate-700">
                  {item.name}: {item.value.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bar Chart for Individual Posts */}
      {data.posts && data.posts.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">
            Post Performance
          </h3>
          <div className="space-y-3">
            {data.posts.map((post, index) => {
              const postEngagement =
                (post.metrics.likes || 0) +
                (post.metrics.shares || 0) +
                (post.metrics.comments || 0);
              const maxEngagement = Math.max(
                ...data.posts!.map(
                  (p) =>
                    (p.metrics.likes || 0) +
                    (p.metrics.shares || 0) +
                    (p.metrics.comments || 0)
                )
              );
              const percentage = maxEngagement > 0 ? (postEngagement / maxEngagement) * 100 : 0;

              return (
                <div key={post.post_id || index} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      Post {index + 1}
                    </span>
                    <span className="text-slate-600">
                      {postEngagement.toLocaleString()} engagement
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full bg-gradient-to-r from-brand-500 to-purple-500 transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

