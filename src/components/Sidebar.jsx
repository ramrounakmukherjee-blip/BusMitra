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
    <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
      <div className="flex items-center gap-3 px-5 py-5">
        <div className="brand-mark"><Bus size={22} /></div>
        <div>
          <div className="text-lg font-extrabold leading-tight tracking-tight text-slate-900">
            BusMitra
          </div>
          <div className="text-[11px] font-medium text-slate-500">{t("kolkataCompanion")}</div>
        </div>
      </div>

      <div className="px-5 pb-3 pt-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
        {t("workspace")}
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV.map(({ id, labelKey, icon: Icon, hintKey }) => {
          const active = view === id;
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                active
                  ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/25"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  active ? "bg-white/15" : "bg-slate-100 text-slate-500 group-hover:bg-white"
                }`}
              >
                <Icon size={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-[13px] font-semibold leading-tight">
                  {t(labelKey)}
                  {id === "tickets" && ticketCount > 0 ? (
                    <span
                      className={`rounded-full px-1.5 text-[10px] font-bold ${
                        active ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {ticketCount}
                    </span>
                  ) : null}
                </span>
                <span
                  className={`block truncate text-[10px] ${
                    active ? "text-emerald-100" : "text-slate-400"
                  }`}
                >
                  {t(hintKey)}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      <div className="space-y-3 p-4">
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800">
            <WifiOff size={12} />
            {t("offlineDemo")}
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-emerald-700/80">
            {t("offlineDescription")}
          </p>
        </div>
        <div className="flex items-center justify-between px-1 text-[10px] font-medium text-slate-400">
          <span className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            {t("fleetLive")}
          </span>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-slate-600"
          >
            <Github size={11} /> v1.0
          </a>
        </div>
      </div>
    </aside>
  );
}

export { NAV };
