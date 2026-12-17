const ACCESS_TOKEN_KEY = "wr_access_token";
const REFRESH_TOKEN_KEY = "wr_refresh_token";
const SESSION_REASON_KEY = "wr_session_reason";

export const tokenStorage = {
  getAccessToken: (): string | null => localStorage.getItem(ACCESS_TOKEN_KEY),
  getRefreshToken: (): string | null => localStorage.getItem(REFRESH_TOKEN_KEY),

  setTokens: (accessToken: string, refreshToken: string): void => {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    localStorage.removeItem(SESSION_REASON_KEY);
  },

  clear: (reason?: string): void => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    if (reason) {
      localStorage.setItem(SESSION_REASON_KEY, reason);
    }
  },

  consumeSessionReason: (): string | null => {
    const reason = localStorage.getItem(SESSION_REASON_KEY);
    if (reason) {
      localStorage.removeItem(SESSION_REASON_KEY);
    }
    return reason;
  },
};
