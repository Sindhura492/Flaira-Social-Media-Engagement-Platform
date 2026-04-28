import { request } from "../request";

export const matchingApi = {
  analyzeVoice: (payload: {
    user_id: string;
    content_samples: string[];
    brand_values?: string[];
  }) => request("/matching/analyze", "POST", payload),

  findMatches: (payload: {
    brand_profile: Record<string, any>;
    campaign_requirements: Record<string, any>;
    top_k?: number;
  }) => request("/matching/find", "POST", payload),
};

