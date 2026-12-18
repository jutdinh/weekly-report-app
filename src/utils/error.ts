import axios from "axios";
import i18n from "@/i18n";

interface ApiErrorBody {
  code?: string;
  message?: string;
  params?: Record<string, string | number>;
}

export function getApiErrorMessage(error: unknown, fallback?: string): string {
  const defaultFallback = fallback || i18n.t("errors:UNKNOWN");

  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) {
      return i18n.t("errors:NETWORK_ERROR");
    }

    const { code, message, params } = error.response.data ?? {};
    if (code && i18n.exists(`errors:${code}`)) {
      return i18n.t(`errors:${code}` as never, params as never);
    }

    return message || defaultFallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return defaultFallback;
}
