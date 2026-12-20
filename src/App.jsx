import { useEffect, useState } from "react";
import { Bus, MapPin, Monitor, Moon, Sun, UserRound, LogOut, X, Mail, LockKeyhole, User, Eye, EyeOff, ArrowRight, ShieldCheck, AlertCircle } from "lucide-react";
import Sidebar, { NAV } from "./components/Sidebar";
import JourneyPlanner from "./components/JourneyPlanner";
import LiveMap from "./components/LiveMap";
import Analytics from "./components/Analytics";
import AIAssistant from "./components/AIAssistant";
import Tickets from "./components/Tickets";
import ScrollFilm from "./components/ScrollFilm";
import { readLocalTickets } from "./lib/api";
import { LANGUAGES, PreferenceContext, usePreferences, useT } from "./lib/preferences";
import { AuthProvider, useAuth } from "./lib/auth";

const PAGE_META = {
  planner: ["journeyPlanner", "plannerSubtitle"],
  map: ["liveMap", "mapSubtitle"],
  analytics: ["analytics", "analyticsSubtitle"],
  assistant: ["assistant", "assistantSubtitle"],
  tickets: ["tickets", "ticketsSubtitle"],
};

function stored(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [theme, setTheme] = useState(() => stored("busmitra-theme", "system"));
  const [language, setLanguage] = useState(() => stored("busmitra-language", "en"));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.lang = language === "bn" ? "bn" : language === "hi" ? "hi" : "en";
    try {
      localStorage.setItem("busmitra-theme", theme);
      localStorage.setItem("busmitra-language", language);
    } catch { /* preferences still work for this session */ }
  }, [theme, language]);

  return (
    <AuthProvider>
      <PreferenceContext.Provider value={{ theme, setTheme, language, setLanguage }}>
        <AppContent entered={entered} setEntered={setEntered} />
      </PreferenceContext.Provider>
    </AuthProvider>
  );
}

function AppContent({ entered, setEntered }) {
  const { authOpen, setAuthOpen } = useAuth();
  const { language } = usePreferences();
  return (
    <>
      <div className={entered ? "hidden" : undefined}>
        <ScrollFilm key={language} language={language} onEnter={() => setEntered(true)} />
      </div>
      {!entered && <IntroBrand />}
      {!entered && <div className="intro-preferences"><Preferences /></div>}
      {!entered && <div className="intro-auth-access"><AuthAccess /></div>}
      {entered && <Dashboard />}
      {authOpen && <SignInDialog onClose={() => setAuthOpen(false)} />}
    </>
  );
}

function AuthAccess() {
  const { user, loading, setAuthOpen, signOut } = useAuth();
  const t = useT();
  if (user) {
    return <div className="auth-user-control"><span className="auth-user-name"><UserRound size={14} /> {user.name}</span><button type="button" onClick={() => signOut().catch(() => {})} title="Sign out" aria-label="Sign out"><LogOut size={14} /><span>{t("signOut")}</span></button></div>;
  }
  return <button className="auth-access-button" type="button" onClick={() => setAuthOpen(true)} disabled={loading}><UserRound size={15} /> {t("signIn")}</button>;
}

function SignInDialog({ onClose }) {
  const { signIn, register, config } = useAuth();
  const t = useT();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKeyDown = (event) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKeyDown);
    const params = new URLSearchParams(window.location.search);
    const code = params.get("auth_error");
    if (code) {
      const messages = {
        google_cancelled: "Google sign-in was cancelled.",
        google_unavailable: "Google sign-in is not configured yet.",
        google_state: "That sign-in link expired. Please try again.",
        google_exchange: "Google could not complete sign-in. Please try again.",
        google_identity: "We could not verify your Google account.",
        google_account_conflict: "This email is linked to another Google account.",
        google_server: "Google sign-in ran into a problem. Please try again.",
      };
      setError(messages[code] || "Sign-in did not complete. Please try again.");
      params.delete("auth_error");
      const query = params.toString();
      window.history.replaceState({}, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
    }
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (!config.emailPassword) throw new Error("Email sign-in needs the BusMitra authentication backend and D1 database to be configured.");
      if (mode === "register") await register(name, email, password);
      else await signIn(email, password);
      onClose();
    } catch (err) {
      setError(err.message || "Could not sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="auth-close" type="button" aria-label="Close sign in" onClick={onClose}><X size={18} /></button>
        <div className="auth-heading">
          <BrandMark size="small" />
          <span className="auth-kicker">BUSMITRA · কলকাতা</span>
          <h2 id="auth-title">{mode === "login" ? t("welcomeBack") : t("createAccount")}</h2>
          <p>{mode === "login" ? t("authContinue") : t("authSave")}</p>
        </div>
        {error && <div className="auth-error" role="alert"><AlertCircle size={16} /> <span>{error}</span></div>}
        <button className="google-signin" type="button" disabled={!config.google} onClick={() => { window.location.assign("/api/auth/google"); }}>
          <GoogleMark /> {config.google ? t("googleContinue") : "Google sign-in · setup required"}
        </button>
        <div className="auth-divider"><span>{t("orEmail")}</span></div>
        <form className="auth-form" onSubmit={submit}>
          {mode === "register" && <label className="auth-field"><span>{t("fullName")}</span><span className="auth-input-wrap"><User size={16} /><input required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" /></span></label>}
          <label className="auth-field"><span>{t("emailAddress")}</span><span className="auth-input-wrap"><Mail size={16} /><input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></span></label>
          <label className="auth-field"><span>{t("password")}</span><span className="auth-input-wrap"><LockKeyhole size={16} /><input required minLength={mode === "register" ? 12 : 1} maxLength={128} type={showPassword ? "text" : "password"} autoComplete={mode === "register" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === "register" ? "At least 12 characters" : "Your password"} /><button type="button" className="auth-toggle-password" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></label>
          {mode === "register" && <p className="auth-password-note"><ShieldCheck size={13} /> Use at least 12 characters.</p>}
          <button className="auth-submit" type="submit" disabled={busy || !config.emailPassword}>{busy ? "Please wait…" : mode === "login" ? t("signIn") : t("createAccount")}<ArrowRight size={16} /></button>
        </form>
        {!config.emailPassword && <p className="auth-setup-note">{t("setupRequired")}</p>}
        <p className="auth-mode-switch">{mode === "login" ? t("newToBusMitra") : t("alreadyHaveAccount")} <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? t("createAccount") : t("signIn")}</button></p>
        <p className="auth-local-note">{t("authLifecycleNote")}</p>
      </section>
    </div>
  );
}

function GoogleMark() {
  return <svg aria-hidden="true" viewBox="0 0 48 48" width="18" height="18"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.91c-.58 2.96-2.26 5.48-4.75 7.18l7.27 5.64c4.25-3.92 7.55-9.68 7.55-17.29Z"/><path fill="#FBBC05" d="M10.54 28.59A14.3 14.3 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.89.93 7.57 2.56 10.78l7.98-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.94-2.13 15.91-5.8l-7.27-5.64c-2.02 1.35-4.6 2.14-8.64 2.14-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>;
}

function IntroBrand() {
  const t = useT();
  return <div className="intro-brand-lockup"><BrandMark size="small" /><span><strong>BusMitra</strong><small>{t("bengalTagline")}</small></span></div>;
}

function Preferences() {
  const { theme, setTheme, language, setLanguage } = usePreferences();
  const t = useT();
  const themes = [
    { id: "light", label: t("light"), Icon: Sun },
    { id: "dark", label: t("dark"), Icon: Moon },
    { id: "system", label: t("system"), Icon: Monitor },
  ];
  return (
    <section className="preference-card" aria-label={t("preferences")}>
      <div className="preference-group">
        <span className="preference-label"><Sun size={13} /> {t("theme")}</span>
        <div className="preference-options" role="group" aria-label={t("theme")}>
          {themes.map(({ id, label, Icon }) => (
            <button key={id} type="button" aria-pressed={theme === id} className={theme === id ? "preference-option selected" : "preference-option"} onClick={() => setTheme(id)} title={label}>
              <Icon size={13} /><span>{label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="preference-group language-group">
        <span className="preference-label">{t("language")}</span>
        <div className="preference-options" role="group" aria-label={t("language")}>
          {LANGUAGES.map(({ id, short, label }) => (
            <button key={id} type="button" aria-label={label} title={label} aria-pressed={language === id} className={language === id ? "preference-option language-option selected" : "preference-option language-option"} onClick={() => setLanguage(id)}>{short}</button>
          ))}
        </div>
      </div>
    </section>
  );
}

function Dashboard() {
  const [view, setView] = useState("planner");
  const [mapRouteId, setMapRouteId] = useState(null);
  const [assistantSeed, setAssistantSeed] = useState(null);
  const tickets = readLocalTickets() || [];
  const t = useT();
  const metaKeys = PAGE_META[view] || PAGE_META.planner;

  function openMap(routeId) { setMapRouteId(routeId); setView("map"); }
  function askAI(query) { setAssistantSeed({ query, nonce: Date.now() }); setView("assistant"); }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-900">
      <Sidebar view={view} onChange={setView} ticketCount={tickets.filter((ticket) => ticket.status === "ACTIVE").length} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 md:px-6">
          <div className="flex items-center gap-2 md:hidden">
            <BrandMark size="small" />
            <span className="text-sm font-extrabold">BusMitra</span>
          </div>
          <div className="hidden md:block">
            <h1 className="text-[15px] font-extrabold tracking-tight text-slate-900">{t(metaKeys[0])}</h1>
            <p className="text-[11px] text-slate-500">{t(metaKeys[1])}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Preferences />
            <AuthAccess />
            <span className="hidden items-center gap-1.5 rounded border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-600 sm:inline-flex"><MapPin size={11} className="text-livery-600" /> Kolkata · কলকাতা</span>
            <span className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wide text-slate-600"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />Live demo</span>
          </div>
        </header>
        <div className="livery-stripe h-1 shrink-0" aria-hidden />
        <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-white px-2 py-1.5 md:hidden">
          {NAV.map(({ id, icon: Icon, labelKey }) => (
            <button key={id} onClick={() => setView(id)} className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${view === id ? "bg-livery-600 text-white" : "text-slate-500 hover:bg-slate-100"}`}>
              <Icon size={12} /> {t(labelKey)}
            </button>
          ))}
        </nav>
        <main className={`min-h-0 flex-1 ${view === "map" || view === "assistant" ? "overflow-hidden" : "overflow-y-auto"}`}>
          {view === "planner" && <JourneyPlanner onOpenMap={openMap} onAskAI={askAI} />}
          {view === "map" && <LiveMap initialRouteId={mapRouteId} onAskAI={askAI} />}
          {view === "analytics" && <Analytics />}
          {view === "assistant" && <AIAssistant seed={assistantSeed} />}
          {view === "tickets" && <Tickets />}
        </main>
      </div>
    </div>
  );
}

export function BrandMark({ size = "normal" }) {
  return <div className={`brand-mark ${size === "small" ? "brand-mark-small" : ""}`} aria-label="BusMitra"><Bus size={size === "small" ? 16 : 22} /></div>;
}
