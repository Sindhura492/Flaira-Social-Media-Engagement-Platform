import { request } from "../request";

export interface User {
  id: string;
  email: string;
  name?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export const authApi = {
  signup: async (email: string, password: string, name?: string): Promise<AuthResponse> => {
    return request("/auth/signup", "POST", { email, password, name });
  },

  login: async (email: string, password: string): Promise<AuthResponse> => {
    return request("/auth/login", "POST", { email, password });
  },

  logout: async (): Promise<void> => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      try {
        await request("/auth/logout", "POST", {});
      } catch (e) {
        // Ignore errors on logout
      }
    }
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
  },

  getMe: async (): Promise<User | null> => {
    const response = await request<{ user_id: string; email: string; name?: string } | null>("/auth/me", "GET");
    if (!response) return null;
    return {
      id: response.user_id,
      email: response.email,
      name: response.name,
    };
  },
};

