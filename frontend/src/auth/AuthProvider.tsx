import {
  useEffect,
  useState,
  type ReactNode
} from "react";
import { authApi } from "../api/auth";
import {
  clearStoredSession,
  getAccessToken,
  ROLE_KEY,
  saveAccessToken,
  SESSION_EXPIRED_EVENT,
  USER_KEY
} from "../api/apiClient";
import type { User } from "../api/types";
import { AuthContext } from "./AuthContext";

function isUser(value: unknown): value is User {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.email === "string" &&
    (candidate.role === "USER" || candidate.role === "ADMIN")
  );
}

function readStoredUser(): User | null {
  if (!getAccessToken()) {
    window.localStorage.removeItem(USER_KEY);
    window.localStorage.removeItem(ROLE_KEY);
    return null;
  }

  const stored = window.localStorage.getItem(USER_KEY);
  if (!stored) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(stored);
    return isUser(parsed) ? parsed : null;
  } catch {
    window.localStorage.removeItem(USER_KEY);
    window.localStorage.removeItem(ROLE_KEY);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readStoredUser);
  const [token, setToken] = useState<string | null>(getAccessToken);

  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () =>
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, []);

  const acceptSession = (nextUser: User, nextToken: string) => {
    saveAccessToken(nextToken);
    window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    window.localStorage.setItem(ROLE_KEY, nextUser.role);
    setUser(nextUser);
    setToken(nextToken);
  };

  const signIn = async (email: string, password: string) => {
    const response = await authApi.login(email, password);
    acceptSession(response.user, response.token);
  };

  const signUp = async (name: string, email: string, password: string) => {
    const response = await authApi.register(name, email, password);
    acceptSession(response.user, response.token);
  };

  const signOut = () => {
    clearStoredSession();
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
