import { request } from "../request";

export const automationApi = {
  list: (user_id: string) =>
    request<{ automations: any[] }>(`/automation/list/${user_id}`, "GET"),
  runNow: (job_id: string) =>
    request<{ status: string; message: string }>(`/automation/run/${job_id}`, "POST"),
  delete: (job_id: string) =>
    request<{ status: string; id: string }>(`/automation/${job_id}`, "DELETE"),
};

