import {
  Bus,
  MapPin,
  Sparkles,
  BarChart3,
  Ticket,
  WifiOff,
  Github,
} from "lucide-react";
import { useT } from "../lib/preferences";

const NAV = [
  { id: "planner", label: "Journey Planner", labelKey: "journeyPlanner", icon: MapPin, hint: "Plan & compare", hintKey: "planCompare" },
  { id: "map", label: "Live Map", labelKey: "liveMap", icon: Bus, hint: "Fleet tracking", hintKey: "fleetTracking" },
  { id: "analytics", label: "Analytics", labelKey: "analytics", icon: BarChart3, hint: "Ops & punctuality", hintKey: "opsPunctuality" },
  { id: "assistant", label: "AI Assistant", labelKey: "assistant", icon: Sparkles, hint: "English · हिन्दी · বাংলা", hintKey: "assistantSubtitle" },
  { id: "tickets", label: "My Tickets", labelKey: "tickets", icon: Ticket, hint: "Book & validate", hintKey: "bookValidate" },
];

export default function Sidebar({ view, onChange, ticketCount = 0 }) {
  const t = useT();
  return (
    <aside className="hidden w-64 shrink-0 flex-col bg-livery-800 text-white md:flex">
      <div className="px-5 pb-4 pt-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-livery-700">
            <Bus size={20} />
          </div>
          <div className="min-w-0">
            <div className="text-lg font-extrabold leading-tight tracking-tight">BusMitra</div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-livery-200">
              Kolkata transit
            </div>
          </div>
        </div>
        <div className="livery-stripe mt-4 h-1.5 rounded-full" aria-hidden />
      </div>

      <div className="px-5 pb-2 text-[9px] font-bold uppercase tracking-[0.2em] text-livery-300">
        Workspace
      </div>

      <nav className="flex-1 space-y-0.5 px-2.5">
        {NAV.map(({ id, label, labelKey, icon: Icon, hint, hintKey }) => {
          const active = view === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={`group flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition ${
                active
                  ? "bg-white text-livery-800"
                  : "text-livery-100 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded ${
                  active
                    ? "bg-livery-50 text-livery-700"
                    : "bg-white/10 text-livery-200 group-hover:bg-white/15"
                }`}
              >
                <Icon size={15} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-[12.5px] font-semibold leading-tight">
                  {labelKey ? t(labelKey) : label}
                  {id === "tickets" && ticketCount > 0 ? (
                    <span
                      className={`rounded px-1.5 text-[10px] font-bold ${
                        active ? "bg-livery-600 text-white" : "bg-white/15 text-white"
                      }`}
                    >
                      {ticketCount}
                    </span>
                  ) : null}
                </span>
                <span
                  className={`block truncate text-[10px] ${
                    active ? "text-livery-500" : "text-livery-300"
                  }`}
                >
                  {hintKey ? t(hintKey) : hint}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      <div className="space-y-3 p-4">
        <div className="rounded-md border border-white/15 bg-white/5 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
            <WifiOff size={12} />
            Offline-safe demo
          </div>
          <p className="mt-1 text-[10px] leading-relaxed text-livery-200">
            Simulated GTFS data + local AI fallback. The QR ticket wallet keeps working without
            Wi-Fi.
          </p>
        </div>
        <div className="flex items-center justify-between px-1 text-[10px] font-medium text-livery-300">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Fleet simulation live
          </span>
          <a
            href="https://github.com/ramrounakmukherjee-blip/BusMitra"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-white"
          >
            <Github size={11} /> v1.0
          </a>
        </div>
      </div>
    </aside>
  );
}

export { NAV };
