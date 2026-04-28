import { request } from "../request";

export const analyticsApi = {
  trackPost: (
    post_id: string,
    platform: string,
    metrics: Record<string, any>,
    user_id?: string,
    campaign_id?: string
  ) =>
    request("/analytics/track", "POST", {
      post_id,
      platform,
      metrics,
      user_id,
      campaign_id,
    }),

  getUserAllPosts: (user_id: string, start_date?: string, end_date?: string) =>
    request<any>(`/analytics/user/${encodeURIComponent(user_id)}${start_date || end_date ? `?${start_date ? `start_date=${encodeURIComponent(start_date)}` : ''}${end_date ? `${start_date ? '&' : ''}end_date=${encodeURIComponent(end_date)}` : ''}` : ''}`, "GET"),

  getCampaignResults: (campaign_id: string, user_id?: string, start_date?: string, end_date?: string) => {
    const params = new URLSearchParams();
    if (user_id) params.append("user_id", user_id);
    if (start_date) params.append("start_date", start_date);
    if (end_date) params.append("end_date", end_date);
    const query = params.toString();
    return request(
      `/analytics/campaign/${campaign_id}${query ? `?${query}` : ""}`,
      "GET"
    );
  },

  parseUrl: (url: string) =>
    request("/analytics/parse-url", "POST", { url }),

  extractMetrics: (url: string) =>
    request("/analytics/extract", "POST", { url }),
};

