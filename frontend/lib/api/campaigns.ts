import { request } from "../request";

export const campaignsApi = {
  create: (payload: {
    user_id: string;
    name: string;
    platform: string;
    tone: string;
    topics: string[];
    schedule: Record<string, any>;
    voice_matches?: string[];
  }) => request("/campaigns/create", "POST", payload),

  generatePosts: (payload: {
    campaign_id: string;
    user_id: string;
    topics: string[];
    platform: string;
    tone: string;
  }) => request("/campaigns/generate-posts", "POST", payload),

  getPosts: (campaign_id: string) =>
    request(`/campaigns/${campaign_id}/posts`, "GET"),

  deletePost: (post_id: string) =>
    request<{ status: string; id: string }>(`/campaigns/posts/${post_id}`, "DELETE"),

  list: (user_id: string) =>
    request<{ campaigns: any[] }>(`/campaigns/list/${user_id}`, "GET"),

  delete: (campaign_id: string) =>
    request<{ status: string; id: string }>(`/campaigns/${campaign_id}`, "DELETE"),
};

