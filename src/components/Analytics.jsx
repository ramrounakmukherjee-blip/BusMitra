import {
  BarChart3,
  Bus,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Sparkles,
  Timer,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { punctualityWeek, routes, serviceSummary, vehicles } from "../data/transitData";
import { crowdHotspots, routeCrowd } from "../lib/planner";
import { CrowdBadge, KpiCard, SectionHeading } from "./ui";

const donutData = [
  { name: "On time", value: serviceSummary.onTimePct, color: "#059669" },
  { name: "Early", value: serviceSummary.earlyPct, color: "#f59e0b" },
  { name: "Delayed", value: serviceSummary.delayedPct, color: "#f43f5e" },
];

const today = new Date().toLocaleDateString("en-IN", {
  weekday: "short",
  day: "2-digit",
  month: "short",
});

export default function Analytics() {
  const hotspots = crowdHotspots();
  const top = hotspots[0];
  const highStops = hotspots.filter((h) => h.level === "High");
  const maxCount = Math.max(...hotspots.map((h) => h.count), 1);
  const busiest = routes
    .map((r) => ({ route: r, crowd: routeCrowd(r.id) }))
    .sort((a, b) => b.crowd.score - a.crowd.score);

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 md:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            <BarChart3 size={13} /> Operator view
          </div>
          <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900">
            Operations analytics
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Network health, crowding and punctuality across 4 routes · Kolkata
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-600 shadow-sm">
          <CalendarClock size={12} className="text-emerald-600" /> {today} · peak window
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          icon={Bus}
          label="Active services"
          value={vehicles.length}
          sub="4 routes · live simulation"
          tone="emerald"
        />
        <KpiCard
          icon={CalendarClock}
          label="Scheduled trips"
          value={serviceSummary.scheduledTrips}
          sub={`${serviceSummary.dailyRiders} daily riders`}
          tone="blue"
        />
        <KpiCard
          icon={CheckCircle2}
          label="On-time rate"
          value={`${serviceSummary.onTimePct}%`}
          sub="+3.2% vs last week"
          tone="emerald"
        />
        <KpiCard
          icon={Timer}
          label="Avg delay"
          value={`${serviceSummary.avgDelayMins}m`}
          sub="Peak factor 1.8×"
          tone="amber"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.45fr]">
        <ChartCard
          icon={CheckCircle2}
          title="Punctuality breakdown"
          subtitle="Today · all routes"
        >
          <div className="relative h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {donutData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v}%`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold tracking-tight text-slate-900">
                {serviceSummary.onTimePct}%
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                on time
              </span>
            </div>
          </div>
          <div className="mt-1 flex justify-center gap-4">
            {donutData.map((d) => (
              <span key={d.name} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <span className="h-2 w-2 rounded-full" style={{ background: d.color }} />
                {d.name} · {d.value}%
              </span>
            ))}
          </div>
        </ChartCard>

        <ChartCard
          icon={TrendingUp}
          title="7-day punctuality"
          subtitle="On time vs early vs delayed (%)"
          right={<span className="rounded-lg bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">84% avg</span>}
        >
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={punctualityWeek} barSize={22} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />
                <YAxis hide domain={[0, 100]} />
                <Tooltip
                  cursor={{ fill: "rgba(15,23,42,0.04)" }}
                  formatter={(v, n) => [`${v}%`, n]}
                />
                <Bar dataKey="onTime" stackId="a" fill="#059669" name="On time" />
                <Bar dataKey="early" stackId="a" fill="#f59e0b" name="Early" />
                <Bar dataKey="delayed" stackId="a" fill="#f43f5e" name="Delayed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 flex justify-center gap-4">
            {[
              ["On time", "#059669"],
              ["Early", "#f59e0b"],
              ["Delayed", "#f43f5e"],
            ].map(([label, color]) => (
              <span key={label} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <span className="h-2 w-2 rounded-full" style={{ background: color }} />
                {label}
              </span>
            ))}
          </div>
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-900 to-slate-950 p-5 text-white shadow-lg">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-emerald-400/20 blur-3xl"
          />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <Sparkles size={13} /> AI crowd summary
              </span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-emerald-100">
                auto-generated
              </span>
            </div>
            <h3 className="mt-2 text-lg font-bold leading-snug">
              Evening peak is the pressure point, led by {top.stopName}.
            </h3>
            <p className="mt-1.5 text-[12px] leading-relaxed text-emerald-100/80">
              {top.stopName} has the strongest crowding signal with {top.count} reports across{" "}
              {top.routes.join(", ")}. {highStops.length} stops are rated High right now, and{" "}
              {busiest[0].route.code} carries the busiest reports. Recommended action: add one
              extra {busiest[0].route.code} service between 18:00–20:00 and nudge riders toward{" "}
              {busiest.at(-1).route.code}, which is running {busiest.at(-1).crowd.level.toLowerCase()}{" "}
              crowding.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-bold text-emerald-100">
                {highStops.length} high-crowd stops
              </span>
              <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-bold text-emerald-100">
                {busiest[0].route.code} busiest route
              </span>
              <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[10px] font-bold text-emerald-100">
                peak 18:00–20:00
              </span>
            </div>
          </div>
        </div>

        <ChartCard icon={Users} title="Crowd hotspots" subtitle="From commuter reports">
          <ul className="space-y-3">
            {hotspots.map((h) => (
              <li key={h.stopName}>
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-semibold text-slate-800">{h.stopName}</span>
                  <CrowdBadge level={h.level} />
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.round((h.count / maxCount) * 100)}%`,
                        background:
                          h.level === "High" ? "#f43f5e" : h.level === "Moderate" ? "#f59e0b" : "#10b981",
                      }}
                    />
                  </div>
                  <span className="w-24 truncate text-right text-[10px] text-slate-400">
                    {h.routes.join(", ")} · {h.count}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>

      <ChartCard
        icon={Bus}
        title="Route load"
        subtitle="Crowd level and frequency per route"
        right={
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">
            <Clock3 size={11} /> updated live
          </span>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {busiest.map(({ route, crowd }) => (
            <div
              key={route.id}
              className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[10px] font-extrabold text-white"
                style={{ background: route.color }}
              >
                {route.code.split("-")[0]}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[12px] font-bold text-slate-800">
                    {route.code} · {route.mode}
                  </span>
                  <CrowdBadge level={crowd.level} />
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.round((crowd.score / 3) * 100)}%`,
                      background: route.color,
                    }}
                  />
                </div>
                <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                  <span>Every {route.frequencyMins} min</span>
                  <span>{route.stopIds.length} stops · ₹{route.fareBase} base</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ChartCard>

      <p className="pb-2 text-center text-[10px] text-slate-400">
        Simulated operations data · BusMitra demo · charts render offline with Recharts
      </p>
    </div>
  );
}

function ChartCard({ icon: Icon, title, subtitle, right, children }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
      <SectionHeading
        icon={Icon}
        eyebrow={subtitle}
        title={title}
        right={right}
      />
      <div className="mt-3">{children}</div>
    </div>
  );
}
