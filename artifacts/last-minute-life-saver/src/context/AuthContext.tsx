import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export interface AuthSession {
  email: string;
  loggedInAt: string;
  rememberMe: boolean;
}

interface AuthCtxValue {
  isAuthenticated: boolean;
  session: AuthSession | null;
  login(email: string, password: string, rememberMe: boolean): { ok: boolean; error?: string };
  logout(): void;
}

const SESSION_KEY = "lm_auth_session";
const SESSION_KEY_TEMP = "lm_auth_session_temp";

function readSession(): AuthSession | null {
  try {
    const v = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY_TEMP);
    return v ? (JSON.parse(v) as AuthSession) : null;
  } catch { return null; }
}

function writeSession(session: AuthSession) {
  const str = JSON.stringify(session);
  if (session.rememberMe) {
    localStorage.setItem(SESSION_KEY, str);
    sessionStorage.removeItem(SESSION_KEY_TEMP);
  } else {
    sessionStorage.setItem(SESSION_KEY_TEMP, str);
    localStorage.removeItem(SESSION_KEY);
  }
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY_TEMP);
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

const AuthCtx = createContext<AuthCtxValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(readSession);

  const login = useCallback((email: string, password: string, rememberMe: boolean): { ok: boolean; error?: string } => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) return { ok: false, error: "Email is required." };
    if (!validateEmail(trimmedEmail)) return { ok: false, error: "Please enter a valid email address." };
    if (!password) return { ok: false, error: "Password is required." };
    if (password.length < 6) return { ok: false, error: "Password must be at least 6 characters." };

    const newSession: AuthSession = { email: trimmedEmail, loggedInAt: new Date().toISOString(), rememberMe };
    writeSession(newSession);
    setSession(newSession);
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  return (
    <AuthCtx.Provider value={{ isAuthenticated: session !== null, session, login, logout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
