const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

function toWsUrl(path: string) {
  const url = new URL(API_BASE);
  url.protocol = url.protocol.replace("http", "ws");
  url.pathname = path;
  return url.toString();
}

export function connectAgentStatus(params: {
  user_id: string;
  topic: string;
  tone?: string;
  platform?: string;
}) {
  const url = new URL(toWsUrl("/ws/agent-status"));
  url.searchParams.set("user_id", params.user_id);
  url.searchParams.set("topic", params.topic);
  if (params.tone) url.searchParams.set("tone", params.tone);
  if (params.platform) url.searchParams.set("platform", params.platform);
  return new WebSocket(url.toString());
}

