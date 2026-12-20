import { useEffect, useState } from "react";
import { Bus, MapPin, Monitor, Moon, Sun } from "lucide-react";
import Sidebar, { NAV } from "./components/Sidebar";
import JourneyPlanner from "./components/JourneyPlanner";
import LiveMap from "./components/LiveMap";
import Analytics from "./components/Analytics";
import AIAssistant from "./components/AIAssistant";
import Tickets from "./components/Tickets";
import ScrollFilm from "./components/ScrollFilm";
import { readLocalTickets } from "./lib/api";
import { LANGUAGES, PreferenceContext, usePreferences, useT } from "./lib/preferences";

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
    <PreferenceContext.Provider value={{ theme, setTheme, language, setLanguage }}>
      <div className={entered ? "hidden" : undefined}>
        <ScrollFilm key={language} language={language} onEnter={() => setEntered(true)} />
      </div>
      {!entered && <IntroBrand />}
      {!entered && <div className="intro-preferences"><Preferences /></div>}
      {entered && <Dashboard />}
    </PreferenceContext.Provider>
  );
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
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-600 sm:inline-flex"><MapPin size={11} className="text-emerald-600" /> Kolkata · কলকাতা</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />Live demo</span>
          </div>
        </header>
        <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-white px-2 py-1.5 md:hidden">
          {NAV.map(({ id, icon: Icon, labelKey }) => (
            <button key={id} onClick={() => setView(id)} className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${view === id ? "bg-emerald-600 text-white" : "text-slate-500 hover:bg-slate-100"}`}>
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
