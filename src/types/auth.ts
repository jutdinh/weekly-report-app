export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: "user" | "admin";
  defaultGroup: string;
  defaultRecipient: string;
}

export interface LoginPayload {
  username: string;
  password: string;
  rememberMe?: boolean;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  rememberMe: boolean;
  user: AuthUser;
}

export interface ForgotPasswordPayload {
  identifier: string;
}

export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}

export interface MessageResponse {
  message: string;
}
