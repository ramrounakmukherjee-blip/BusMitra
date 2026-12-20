import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpDown,
  CalendarClock,
  Clock,
  Map as MapIcon,
  MapPin,
  Navigation,
  Radio,
  Route as RouteIcon,
  Search,
  Sparkles,
} from "lucide-react";
import { city, routes, stops } from "../data/transitData";
import {
  formatDuration,
  formatTime,
  getRoute,
  getStop,
  journeyRationale,
  planJourneys,
  routeCrowd,
  routeSchedule,
  upcomingDepartures,
} from "../lib/planner";
import { CrowdBadge, RouteChip, SectionHeading } from "./ui";
import { useT } from "../lib/preferences";

const TABS = [
  { id: "plan", label: "Plan your journey", labelKey: "planJourney", icon: Search },
  { id: "departures", label: "Live departures", labelKey: "liveDepartures", icon: Radio },
  { id: "timetable", label: "Find a timetable", labelKey: "timetable", icon: CalendarClock },
];

function referenceDate(mode, time) {
  if (mode === "now") return new Date();
  const [h, m] = (time || "09:30").split(":").map(Number);
  const d = new Date();
  d.setHours(h || 9, m || 30, 0, 0);
  if (mode === "arrive") d.setMinutes(d.getMinutes() - 35);
  return d;
}

export default function JourneyPlanner({ onOpenMap, onAskAI }) {
  const t = useT();
  const [tab, setTab] = useState("plan");
  const [fromId, setFromId] = useState("ST-HWH");
  const [toId, setToId] = useState("ST-GRH");
  const [whenMode, setWhenMode] = useState("now");
  const [whenTime, setWhenTime] = useState("09:30");
  const [refresh, setRefresh] = useState(0);

  const results = useMemo(
    () => planJourneys(fromId, toId, { now: referenceDate(whenMode, whenTime) }),
    [fromId, toId, whenMode, whenTime, refresh]
  );

  function changeFrom(id) {
    if (id === toId) setToId(fromId);
    setFromId(id);
  }
  function changeTo(id) {
    if (id === fromId) setFromId(toId);
    setToId(id);
  }
  function swap() {
    setFromId(toId);
    setToId(fromId);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 md:p-7">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-950 p-5 text-white shadow-xl shadow-emerald-950/20 md:p-7">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-emerald-300/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 left-1/3 h-60 w-60 rounded-full bg-teal-400/10 blur-3xl"
        />
        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-emerald-200">
                <MapPin size={13} /> {t("planEyebrow")} · {city.name}, কলকাতা
              </div>
              <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight md:text-4xl">
                {t("whereToday")}
              </h1>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-emerald-100/80">
                Bus, metro and feeder options with AI-ranked routes, live crowding and
                zero-guess transfers.
              </p>
            </div>
            <div className="hidden rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-[11px] backdrop-blur sm:block">
              <div className="font-semibold text-emerald-100">{t("serviceWindow")}</div>
              <div className="text-lg font-bold leading-tight">05:30 – 23:15</div>
              <div className="text-emerald-200/70">6 {t("vehiclesActive")}</div>
            </div>
          </div>

          <div className="mt-5 inline-flex flex-wrap gap-1 rounded-xl bg-emerald-950/30 p-1">
            {TABS.map(({ id, labelKey, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold transition md:text-xs ${
                  tab === id
                    ? "bg-white text-emerald-800 shadow"
                    : "text-emerald-100 hover:bg-white/10"
                }`}
              >
                <Icon size={13} /> {t(labelKey)}
              </button>
            ))}
          </div>

          {tab === "plan" && (
            <div className="mt-4 rounded-2xl border border-white/15 bg-emerald-950/25 p-3 backdrop-blur">
              <div className="grid gap-2 md:grid-cols-[1fr_auto_1fr] md:items-end">
                <StopSelectDark label="From" icon={<MapPin size={11} />} value={fromId} onChange={changeFrom} />
                <button
                  onClick={swap}
                  aria-label="Swap origin and destination"
                  className="mx-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:rotate-180 hover:bg-white/20"
                >
                  <ArrowUpDown size={15} />
                </button>
                <StopSelectDark label="To" icon={<Navigation size={11} />} value={toId} onChange={changeTo} />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg bg-white/10 p-0.5">
                  {[
                    { id: "now", label: t("leaveNow") },
                    { id: "at", label: t("leaveAt") },
                    { id: "arrive", label: t("arriveBy") },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setWhenMode(m.id)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                        whenMode === m.id ? "bg-white text-emerald-800" : "text-emerald-100 hover:bg-white/10"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                {whenMode !== "now" && (
                  <input
                    type="time"
                    value={whenTime}
                    onChange={(e) => setWhenTime(e.target.value)}
                    className="rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-[11px] font-semibold text-white outline-none [color-scheme:dark]"
                  />
                )}
                <button
                  onClick={() => setRefresh((r) => r + 1)}
                  className="ml-auto inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-emerald-800 shadow-lg shadow-emerald-950/20 transition hover:bg-emerald-50 active:scale-[0.98]"
                >
                  <Navigation size={15} /> {t("getDirections")}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {tab === "plan" && (
        <div className="space-y-3">
          <SectionHeading
            icon={RouteIcon}
            eyebrow={t("rankedResults")}
            title={`${results.length} route${results.length === 1 ? "" : "s"} · ${getStop(fromId).name} to ${getStop(toId).name}`}
            right={
              <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
                {t("sortedBy")}
              </span>
            }
          />
          {results.map((journey, i) => (
            <RouteCard
              key={journey.id}
              journey={journey}
              rank={i + 1}
              fastest={i === 0}
              fromName={getStop(fromId).name}
              toName={getStop(toId).name}
              onOpenMap={onOpenMap}
              onAskAI={onAskAI}
            />
          ))}
          {!results.length && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <RouteIcon className="mx-auto text-slate-300" size={28} />
              <p className="mt-2 text-sm font-semibold text-slate-700">
                No connected route between these stops
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try a hub like Esplanade, Park Street or Science City.
              </p>
            </div>
          )}
        </div>
      )}

      {tab === "departures" && <DeparturesPanel stopId={fromId} onChangeStop={changeFrom} />}
      {tab === "timetable" && <TimetablePanel />}
    </div>
  );
}

function StopSelectDark({ label, icon, value, onChange }) {
  return (
    <label className="block">
      <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200/80">
        {icon} {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-white/15 bg-emerald-950/40 px-3 py-2.5 text-sm font-semibold text-white outline-none transition focus:border-emerald-300/70 focus:ring-2 focus:ring-emerald-300/30"
      >
        {stops.map((s) => (
          <option key={s.id} value={s.id} className="bg-white text-slate-900">
            {s.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function RouteCard({ journey, rank, fastest, fromName, toName, onOpenMap, onAskAI }) {
  const firstRoute = getRoute(journey.legs[0].routeId);
  return (
    <article className="fade-up rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-emerald-200 hover:shadow-md md:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
            rank === 1
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
              : "bg-slate-100 text-slate-500"
          }`}
        >
          {rank}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {journey.legs.map((leg, i) => (
              <span key={i} className="inline-flex items-center gap-1.5">
                {i > 0 && <ArrowRight size={12} className="text-slate-300" />}
                <RouteChip code={leg.routeCode} color={leg.color} />
              </span>
            ))}
            <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">
              {journey.transfers === 0
                ? "Direct"
                : `${journey.transfers} transfer${journey.transfers > 1 ? "s" : ""}`}
            </span>
            <CrowdBadge level={journey.crowdLevel} />
            {journey.recommended && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                <Sparkles size={11} /> AI pick
              </span>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-2xl font-extrabold tracking-tight text-slate-900">
              {formatDuration(journey.totalMinutes)}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {formatTime(journey.departure)} → {formatTime(journey.arrival)}
            </span>
            <span className="text-xs font-bold text-slate-700">₹{journey.fare}</span>
            <span className="text-[11px] text-slate-400">
              · {journey.waitMinutes} min avg wait
            </span>
          </div>

          <div className="mt-1.5 text-[11px] text-slate-500">
            {journey.legs
              .map(
                (l) =>
                  `${getStop(l.boardStopId).name} → ${getStop(l.alightStopId).name}`
              )
              .join(" · ")}
          </div>

          {journey.recommended && (
            <p className="mt-2 inline-flex items-start gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-medium text-emerald-800">
              <Sparkles size={12} className="mt-0.5 shrink-0" />
              AI: {journeyRationale(journey, fastest)}.
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-row gap-2 sm:flex-col">
          <button
            onClick={() => onOpenMap(firstRoute.id)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-bold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 sm:flex-none"
          >
            <MapIcon size={12} /> Map
          </button>
          <button
            onClick={() =>
              onAskAI(`Explain the best route from ${fromName} to ${toName} with fewer transfers`)
            }
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-[11px] font-bold text-white shadow-sm shadow-emerald-600/30 transition hover:bg-emerald-700 sm:flex-none"
          >
            <Sparkles size={12} /> Ask AI
          </button>
        </div>
      </div>
    </article>
  );
}

function StopSelectLight({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 outline-none focus:border-emerald-400"
    >
      {stops.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
    </select>
  );
}

function DeparturesPanel({ stopId, onChangeStop }) {
  const departures = upcomingDepartures(stopId);
  return (
    <div className="fade-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <SectionHeading
        icon={Radio}
        eyebrow="Live board"
        title={`Next departures · ${getStop(stopId).name}`}
        right={<StopSelectLight value={stopId} onChange={onChangeStop} />}
      />
      <div className="mt-3 divide-y divide-slate-100">
        {departures.map(({ route, nextIn, toward, crowd }) => (
          <div key={route.id} className="flex items-center gap-3 py-3">
            <RouteChip code={route.code} color={route.color} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-slate-800">
                towards {toward}
              </div>
              <div className="text-[11px] text-slate-500">
                Every {route.frequencyMins} min · {route.mode}
              </div>
            </div>
            <CrowdBadge level={crowd.level} />
            <div className="w-16 text-right">
              <div className="text-sm font-extrabold text-emerald-700">{nextIn} min</div>
              <div className="text-[10px] text-slate-400">next bus</div>
            </div>
          </div>
        ))}
        {!departures.length && (
          <p className="py-8 text-center text-sm text-slate-500">
            No routes serve this stop in the demo network.
          </p>
        )}
      </div>
    </div>
  );
}

function TimetablePanel() {
  const [routeId, setRouteId] = useState(routes[0].id);
  const route = getRoute(routeId);
  const schedule = routeSchedule(routeId);
  const crowd = routeCrowd(routeId);

  return (
    <div className="fade-up grid gap-4 lg:grid-cols-[1.15fr_1fr]">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <SectionHeading
          icon={CalendarClock}
          eyebrow="Stop-by-stop"
          title="Route timetable"
          right={
            <select
              value={routeId}
              onChange={(e) => setRouteId(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 outline-none focus:border-emerald-400"
            >
              {routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.code} · {r.name}
                </option>
              ))}
            </select>
          }
        />
        <ol className="ml-2 mt-4 space-y-3 border-l border-dashed border-slate-200 pl-5">
          {schedule.map((row) => (
            <li key={row.stopId} className="relative">
              <span
                className="absolute -left-[26px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white shadow"
                style={{ background: route.color }}
              />
              <div className="flex justify-between text-sm">
                <span className="font-semibold text-slate-800">{row.stop.name}</span>
                <span className="font-medium text-slate-500">+{row.mins} min</span>
              </div>
              <div className="text-[11px] text-slate-400">Fare ₹{row.fare} from origin</div>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-col rounded-2xl bg-gradient-to-br from-emerald-800 to-emerald-950 p-5 text-white shadow-lg">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: route.color }} />
          <span className="text-sm font-bold">{route.code}</span>
          <span className="text-[11px] text-emerald-200">{route.mode}</span>
        </div>
        <h3 className="mt-1 text-2xl font-extrabold tracking-tight">{route.name}</h3>
        <div className="mt-4 grid grid-cols-2 gap-3 text-[11px]">
          <Fact label="Frequency" value={`Every ${route.frequencyMins} min`} />
          <Fact label="Base fare" value={`₹${route.fareBase}`} />
          <Fact label="First bus" value="05:30" />
          <Fact label="Last bus" value="23:15" />
          <Fact label="Crowd now" value={crowd.level} />
          <Fact label="Stops" value={`${route.stopIds.length}`} />
        </div>
        <div className="mt-auto rounded-xl bg-white/10 p-3 text-[11px] leading-relaxed text-emerald-50">
          <span className="font-bold text-white">AI tip:</span>{" "}
          {crowd.level === "High"
            ? `This route is busy right now. Shift 30 minutes earlier or combine with a parallel feeder for a calmer ride.`
            : `Good time to ride ${route.code}. Transfers at Esplanade and Park Street are the smoothest in the network.`}
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-emerald-200/70">
          <Clock size={11} /> Simulated schedule · demo GTFS data
        </div>
      </div>
    </div>
  );
}

function Fact({ label, value }) {
  return (
    <div className="rounded-xl bg-white/10 px-3 py-2">
      <div className="text-[9px] font-bold uppercase tracking-wider text-emerald-200/80">{label}</div>
      <div className="mt-0.5 text-sm font-bold">{value}</div>
    </div>
  );
}
