import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);

async function requestAuth(path, payload) {
  let response;
  try {
    response = await fetch(`/api/auth/${path}`, {
      method: payload ? "POST" : "GET",
      headers: payload ? { "content-type": "application/json" } : undefined,
      body: payload ? JSON.stringify(payload) : undefined,
      credentials: "same-origin",
    });
  } catch {
    throw new Error("The sign-in service is unavailable. Deploy BusMitra with its authentication backend to use accounts.");
  }
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error("The sign-in API is not available here. Run Cloudflare Pages Functions with the configured D1 database.");
  }
  let data = {};
  try { data = await response.json(); } catch { throw new Error("The authentication service returned an invalid response."); }
  if (!response.ok) {
    throw new Error(data.error || "The authentication service is not available in this environment.");
  }
  return data;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState({ emailPassword: false, google: false });

  const refresh = useCallback(async () => {
    try {
      const data = await requestAuth("session");
      setUser(data.user || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let live = true;
    Promise.all([requestAuth("config"), requestAuth("session")]).then(([settings, session]) => {
      if (!live) return;
      setConfig({ emailPassword: Boolean(settings.emailPassword), google: Boolean(settings.google) });
      setUser(session.user || null);
    }).catch(() => {
      if (!live) return;
      setConfig({ emailPassword: false, google: false });
      setUser(null);
    }).finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);

  const signIn = useCallback(async (email, password) => {
    const data = await requestAuth("login", { email, password });
    setUser(data.user);
    setAuthOpen(false);
    return data.user;
  }, []);
  const register = useCallback(async (name, email, password) => {
    const data = await requestAuth("register", { name, email, password });
    setUser(data.user);
    setAuthOpen(false);
    return data.user;
  }, []);
  const signOut = useCallback(async () => {
    try { await requestAuth("logout", {}); } finally { setUser(null); }
  }, []);

  const value = useMemo(() => ({ user, loading, config, authOpen, setAuthOpen, signIn, register, signOut, refresh }), [user, loading, config, authOpen, signIn, register, signOut, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
