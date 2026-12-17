import { http } from "./http";
import { tokenStorage } from "../utils/tokenStorage";

export interface AuthUser {
  id: string;
  username: string;
  name?: string;
  email?: string;
  role: "user" | "admin";
  defaultGroup: string;
  defaultRecipient: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface RegisterPayload {
  username: string;
  password: string;
  name?: string;
  email?: string;
  defaultGroup?: string;
  defaultRecipient?: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export const authApi = {
  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const { data } = await http.post<AuthResponse>("/auth/register", payload);
    tokenStorage.setTokens(data.accessToken, data.refreshToken);
    return data;
  },

  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const { data } = await http.post<AuthResponse>("/auth/login", payload);
    tokenStorage.setTokens(data.accessToken, data.refreshToken);
    return data;
  },

  getMe: async (): Promise<AuthUser> => {
    const { data } = await http.get<AuthUser>("/auth/me");
    return data;
  },

  logout: async (): Promise<void> => {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      if (refreshToken) {
        await http.post("/auth/logout", { refreshToken });
      }
    } finally {
      tokenStorage.clear();
    }
  },
};
