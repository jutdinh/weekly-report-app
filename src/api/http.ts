import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { tokenStorage } from "../utils/tokenStorage";
import i18n from "@/i18n";

const BASE_URL = import.meta.env.VITE_API_URL;

export const http = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
});

interface RetryRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let isRefreshing = false;
let pendingQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}> = [];

function resolveQueue(error: unknown, newToken: string | null = null) {
  pendingQueue.forEach((item) => {
    if (error) item.reject(error);
    else if (newToken) item.resolve(newToken);
  });
  pendingQueue = [];
}

function redirectToLogin(reason: string) {
  tokenStorage.clear(reason);
  if (window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
}

http.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers["Accept-Language"] = i18n.resolvedLanguage || "vi";
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<{ code?: string; message?: string }>) => {
    const originalRequest = error.config as RetryRequestConfig | undefined;
    const status = error.response?.status;
    const code = error.response?.data?.code;

    const isAuthPath =
      originalRequest?.url?.includes("/auth/login") ||
      originalRequest?.url?.includes("/auth/register") ||
      originalRequest?.url?.includes("/auth/refresh");

    if (
      originalRequest &&
      !isAuthPath &&
      status === 401 &&
      code === "TOKEN_EXPIRED" &&
      !originalRequest._retry
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(http(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = tokenStorage.getRefreshToken();
        if (!refreshToken) throw new Error("MISSING_REFRESH_TOKEN");

        const { data } = await axios.post<{
          accessToken: string;
          refreshToken: string;
        }>(`${BASE_URL}/auth/refresh`, { refreshToken });

        tokenStorage.setTokens(data.accessToken, data.refreshToken);
        resolveQueue(null, data.accessToken);

        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return http(originalRequest);
      } catch (refreshErr) {
        resolveQueue(refreshErr, null);
        redirectToLogin(
          "Phiên đăng nhập 1 ngày đã hết hạn. Vui lòng đăng nhập lại.",
        );
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    if (
      !isAuthPath &&
      status === 401 &&
      (code === "INVALID_TOKEN" ||
        code === "NO_TOKEN" ||
        code === "USER_INACTIVE")
    ) {
      redirectToLogin("Phiên làm việc không hợp lệ. Vui lòng đăng nhập lại.");
    }

    return Promise.reject(error);
  },
);
