import type {
  AuthUser,
  ForgotPasswordPayload,
  LoginPayload,
  LoginResponse,
  MessageResponse,
  ResetPasswordPayload,
} from "@/types";
import { http } from "./http";

export const authApi = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await http.post<LoginResponse>("/auth/login", payload);
    return data;
  },

  async getMe(): Promise<AuthUser> {
    const { data } = await http.get<AuthUser>("/auth/me");
    return data;
  },

  async logout(refreshToken?: string | null): Promise<MessageResponse> {
    const { data } = await http.post<MessageResponse>("/auth/logout", {
      refreshToken,
    });
    return data;
  },

  async forgotPassword(
    payload: ForgotPasswordPayload,
  ): Promise<MessageResponse> {
    const { data } = await http.post<MessageResponse>(
      "/auth/forgot-password",
      payload,
    );
    return data;
  },

  async resetPassword(
    payload: ResetPasswordPayload,
  ): Promise<MessageResponse> {
    const { data } = await http.post<MessageResponse>(
      "/auth/reset-password",
      payload,
    );
    return data;
  },
};
