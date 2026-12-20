import { useState } from "react";
import { Bus, MapPin } from "lucide-react";
import Sidebar, { NAV } from "./components/Sidebar";
import JourneyPlanner from "./components/JourneyPlanner";
import LiveMap from "./components/LiveMap";
import Analytics from "./components/Analytics";
import AIAssistant from "./components/AIAssistant";
import Tickets from "./components/Tickets";
import ScrollFilm from "./components/ScrollFilm";
import { readLocalTickets } from "./lib/api";

const PAGE_META = {
  planner: {
    title: "Journey Planner",
    subtitle: "Point-to-point routes with AI-ranked options",
  },
  map: { title: "Live Map", subtitle: "Real-time fleet simulation across 4 routes" },
  analytics: { title: "Analytics", subtitle: "Crowding, punctuality and route load" },
  assistant: { title: "AI Assistant", subtitle: "Ask in English, हिन्दी or বাংলা" },
  tickets: { title: "My Tickets", subtitle: "QR passes, concessions and conductor mode" },
};

export default function App() {
  const [entered, setEntered] = useState(false);

  return (
    <>
      <div className={entered ? "hidden" : undefined}>
        <ScrollFilm onEnter={() => setEntered(true)} />
      </div>
      {entered && <Dashboard />}
    </>
  );
}

function Dashboard() {
  const [view, setView] = useState("planner");
  const [mapRouteId, setMapRouteId] = useState(null);
  const [assistantSeed, setAssistantSeed] = useState(null);

  const tickets = readLocalTickets() || [];
  const meta = PAGE_META[view] || PAGE_META.planner;

  function openMap(routeId) {
    setMapRouteId(routeId);
    setView("map");
  }

  function askAI(query) {
    setAssistantSeed({ query, nonce: Date.now() });
    setView("assistant");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 text-slate-900">
      <Sidebar
        view={view}
        onChange={setView}
        ticketCount={tickets.filter((t) => t.status === "ACTIVE").length}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 md:px-6">
          <div className="flex items-center gap-2 md:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Bus size={16} />
            </div>
            <span className="text-sm font-extrabold">BusMitra</span>
          </div>
          <div className="hidden md:block">
            <h1 className="text-[15px] font-extrabold tracking-tight text-slate-900">
              {meta.title}
            </h1>
            <p className="text-[11px] text-slate-500">{meta.subtitle}</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-slate-600 sm:inline-flex">
              <MapPin size={11} className="text-emerald-600" /> Kolkata
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              Live demo
            </span>
          </div>
        </header>

        <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-white px-2 py-1.5 md:hidden">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setView(id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition ${
                view === id
                  ? "bg-emerald-600 text-white"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              <Icon size={12} /> {label}
            </button>
          ))}
        </nav>

        <main
          className={`min-h-0 flex-1 ${
            view === "map" || view === "assistant" ? "overflow-hidden" : "overflow-y-auto"
          }`}
        >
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
