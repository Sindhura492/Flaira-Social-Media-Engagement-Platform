type HttpMethod = "GET" | "POST" | "DELETE" | "PUT";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";
const API_KEY =
  process.env.NEXT_PUBLIC_BACKEND_API_KEY ||
  process.env.BACKEND_API_KEY ||
  "local-dev-key";

export async function request<T>(
  path: string,
  method: HttpMethod,
  body?: unknown,
  overrideMethod?: string
): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Api-Key": API_KEY,
  };
  
  // Add auth token if available (except for auth endpoints)
  if (token && !path.startsWith("/auth/")) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  
  const res = await fetch(`${API_BASE}${path}`, {
    method: overrideMethod || method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "API error");
  }
  return res.json();
}

