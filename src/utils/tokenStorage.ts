const ACCESS_TOKEN_KEY = "wr_access_token";
const REFRESH_TOKEN_KEY = "wr_refresh_token";
const SESSION_REASON_KEY = "wr_session_reason";
const REMEMBERED_USERNAME_KEY = "wr_remembered_username";

function resolveStorage(rememberMe?: boolean): Storage {
  if (typeof rememberMe === "boolean") {
    return rememberMe ? localStorage : sessionStorage;
  }
  if (
    sessionStorage.getItem(REFRESH_TOKEN_KEY) ||
    sessionStorage.getItem(ACCESS_TOKEN_KEY)
  ) {
    return sessionStorage;
  }
  return localStorage;
}

export const tokenStorage = {
  getAccessToken: (): string | null =>
    localStorage.getItem(ACCESS_TOKEN_KEY) ??
    sessionStorage.getItem(ACCESS_TOKEN_KEY),

  getRefreshToken: (): string | null =>
    localStorage.getItem(REFRESH_TOKEN_KEY) ??
    sessionStorage.getItem(REFRESH_TOKEN_KEY),

  isRemembered: (): boolean =>
    Boolean(
      localStorage.getItem(REFRESH_TOKEN_KEY) ||
      localStorage.getItem(ACCESS_TOKEN_KEY),
    ),

  setTokens: (
    accessToken: string,
    refreshToken: string,
    rememberMe?: boolean,
  ): void => {
    const target = resolveStorage(rememberMe);
    const other = target === localStorage ? sessionStorage : localStorage;

    target.setItem(ACCESS_TOKEN_KEY, accessToken);
    target.setItem(REFRESH_TOKEN_KEY, refreshToken);

    other.removeItem(ACCESS_TOKEN_KEY);
    other.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(SESSION_REASON_KEY);
  },

  clear: (reason?: string): void => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);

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

  getRememberedUsername: (): string =>
    localStorage.getItem(REMEMBERED_USERNAME_KEY) ?? "",

  setRememberedUsername: (username: string | null): void => {
    if (username) {
      localStorage.setItem(REMEMBERED_USERNAME_KEY, username);
    } else {
      localStorage.removeItem(REMEMBERED_USERNAME_KEY);
    }
  },
};
