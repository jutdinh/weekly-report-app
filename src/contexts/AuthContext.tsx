import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import axios from "axios";
import { useQueryClient } from "@tanstack/react-query";
import {
  authKeys,
  useLoginMutation,
  useLogoutMutation,
  useMeQuery,
} from "@/hooks/useAuthQueries";
import type { AuthUser, LoginPayload } from "@/types";
import { tokenStorage } from "@/utils/tokenStorage";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isLoggingIn: boolean;
  isLoggingOut: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUserData: (user: AuthUser) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState<boolean>(() =>
    Boolean(tokenStorage.getAccessToken()),
  );

  const meQuery = useMeQuery(hasToken);
  const loginMutation = useLoginMutation();
  const logoutMutation = useLogoutMutation();

  useEffect(() => {
    if (!meQuery.isError) return;

    const status = axios.isAxiosError(meQuery.error)
      ? meQuery.error.response?.status
      : undefined;

    if (status === 401 || status === 403) {
      tokenStorage.clearTokens();
      setHasToken(false);
      queryClient.removeQueries({ queryKey: authKeys.me() });
    }
  }, [meQuery.isError, meQuery.error, queryClient]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const res = await loginMutation.mutateAsync(payload);
      setHasToken(true);
      return res.user;
    },
    [loginMutation],
  );

  const logout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // onSettled trong useLogoutMutation đã dọn token & queryClient.clear()
    } finally {
      setHasToken(false);
    }
  }, [logoutMutation]);

  const refreshUser = useCallback(async () => {
    const token = tokenStorage.getAccessToken();
    if (!token) {
      setHasToken(false);
      queryClient.removeQueries({ queryKey: authKeys.me() });
      return;
    }
    setHasToken(true);
    await queryClient.invalidateQueries({ queryKey: authKeys.me() });
  }, [queryClient]);

  const setUserData = useCallback(
    (nextUser: AuthUser) => {
      queryClient.setQueryData<AuthUser>(authKeys.me(), nextUser);
    },
    [queryClient],
  );

  const user = hasToken ? (meQuery.data ?? null) : null;
  const isLoading = hasToken && meQuery.isLoading;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      isLoggingIn: loginMutation.isPending,
      isLoggingOut: logoutMutation.isPending,
      login,
      logout,
      refreshUser,
      setUserData,
    }),
    [
      user,
      isLoading,
      loginMutation.isPending,
      logoutMutation.isPending,
      login,
      logout,
      refreshUser,
      setUserData,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
