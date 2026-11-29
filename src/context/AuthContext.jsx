import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as authApi from "../services/authApi.js";
import { getToken, setToken } from "../services/apiClient.js";

// Without a provider (isolated component tests) nobody is logged in.
const AuthContext = createContext({
  user: null,
  loading: false,
  login: async () => {
    throw new Error("AuthProvider is missing");
  },
  register: async () => {
    throw new Error("AuthProvider is missing");
  },
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // If a token is stored we don't know who it belongs to until /me answers.
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return undefined;
    let cancelled = false;
    authApi
      .fetchMe()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch((err) => {
        // Only a rejected token ends the session; a network blip keeps it.
        if (err.status === 401) setToken(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // apiClient fires this when the API rejects our token.
  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener("univent:session-expired", onExpired);
    return () => window.removeEventListener("univent:session-expired", onExpired);
  }, []);

  const finishAuth = useCallback(({ token, user: loggedIn }) => {
    setToken(token);
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const login = useCallback(
    async (credentials) => finishAuth(await authApi.login(credentials)),
    [finishAuth]
  );

  const register = useCallback(
    async (details) => finishAuth(await authApi.register(details)),
    [finishAuth]
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
