import { request } from "../request";

export const engagementApi = {
  generateComment: (payload: {
    user_id: string;
    post_content: string;
    context?: string;
    tone?: string;
  }) => request("/engagement/comment", "POST", payload),

  generateResponses: (payload: {
    user_id: string;
    incoming_comment: string;
    original_post: string;
    response_type?: string;
  }) => request("/engagement/responses", "POST", payload),
};

