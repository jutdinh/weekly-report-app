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

export interface MessageResponse {
  message: string;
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
  rememberMe?: boolean;
}

export const authApi = {
  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const { data } = await http.post<AuthResponse>("/auth/register", payload);
    tokenStorage.setTokens(data.accessToken, data.refreshToken, true);
    return data;
  },

  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const { data } = await http.post<AuthResponse>("/auth/login", payload);
    tokenStorage.setTokens(
      data.accessToken,
      data.refreshToken,
      Boolean(payload.rememberMe),
    );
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

  forgotPassword: async (identifier: string): Promise<MessageResponse> => {
    const { data } = await http.post<MessageResponse>("/auth/forgot-password", {
      identifier,
    });
    return data;
  },

  resetPassword: async (
    token: string,
    newPassword: string,
  ): Promise<MessageResponse> => {
    const { data } = await http.post<MessageResponse>("/auth/reset-password", {
      token,
      newPassword,
    });
    return data;
  },
};
