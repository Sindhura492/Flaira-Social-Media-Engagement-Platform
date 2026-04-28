type HttpMethod = "GET" | "POST";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";
const API_KEY =
  process.env.NEXT_PUBLIC_BACKEND_API_KEY ||
  process.env.BACKEND_API_KEY ||
  "local-dev-key";

async function request<T>(
  path: string,
  method: HttpMethod | "DELETE",
  body?: unknown,
  overrideMethod?: string
): Promise<T> {
  const actualMethod = overrideMethod || method;
  const res = await fetch(`${API_BASE}${path}`, {
    method: actualMethod,
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": API_KEY,
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "API error");
  }
  return res.json();
}

export const api = {
  generate: (payload: {
    user_id: string;
    topic: string;
    tone?: string;
    platform?: string;
    include_cta?: boolean;
    campaign_id?: string;
  }) => request("/generate", "POST", payload),
  improve: (payload: {
    user_id: string;
    draft: string;
    goal: string;
    platform?: string;
  }) => request("/improve", "POST", payload),
  ragEmbed: (payload: { user_id: string; content: string; source?: string }) =>
    request("/rag/embed", "POST", payload),
  ragQuery: (payload: { user_id: string; query: string; top_k?: number }) =>
    request("/rag/query", "POST", payload),
  listDrafts: (user_id: string) =>
    request(`/content/drafts?user_id=${encodeURIComponent(user_id)}`, "GET"),
  getDraft: (id: string, user_id: string) =>
    request(`/content/drafts/${encodeURIComponent(id)}?user_id=${encodeURIComponent(user_id)}`, "GET"),
  deleteDraft: (draft_id: string) =>
    request(`/content/drafts/${encodeURIComponent(draft_id)}/delete`, "POST"),
  listStyles: (user_id: string) =>
    request<{ styles: any[] }>(`/content/styles/${encodeURIComponent(user_id)}`, "GET"),
  deleteStyle: (style_id: string, user_id: string) =>
    request(`/content/styles/${encodeURIComponent(style_id)}/delete?user_id=${encodeURIComponent(user_id)}`, "POST"),
  createAutomation: (payload: {
    user_id: string;
    platform?: string;
    tone?: string;
    topic_seed?: string;
    hour?: number;
    minute?: number;
    timezone?: string;
    campaign_id?: string;
  }) => request("/automation/create", "POST", payload),
};

