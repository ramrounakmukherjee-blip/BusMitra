import { CROWD_COLORS } from "../lib/planner";

const CROWD_STYLES = {
  Low: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Moderate: "bg-amber-50 text-amber-700 ring-amber-600/20",
  High: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

export function CrowdBadge({ level, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${CROWD_STYLES[level] || CROWD_STYLES.Low} ${className}`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: CROWD_COLORS[level] || CROWD_COLORS.Low }}
      />
      {level} crowd
    </span>
  );
}

const STATUS_STYLES = {
  "On Time": "bg-emerald-500/15 text-emerald-300 ring-emerald-400/30",
  Delayed: "bg-rose-500/15 text-rose-300 ring-rose-400/30",
  Early: "bg-amber-500/15 text-amber-300 ring-amber-400/30",
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${STATUS_STYLES[status] || STATUS_STYLES["On Time"]}`}
    >
      {status}
    </span>
  );
}

export function RouteChip({ code, color, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-700 ${className}`}
    >
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      {code}
    </span>
  );
}

export function SectionHeading({ icon: Icon, eyebrow, title, right }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700">
          {Icon ? <Icon size={13} /> : null}
          {eyebrow}
        </div>
        <h2 className="mt-0.5 text-lg font-bold tracking-tight text-slate-900">{title}</h2>
      </div>
      {right}
    </div>
  );
}

export function KpiCard({ icon: Icon, label, value, sub, tone = "emerald" }) {
  const tones = {
    emerald: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-700",
    slate: "bg-slate-100 text-slate-700",
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon size={15} />
        </span>
      </div>
      <div className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">{value}</div>
      {sub ? <div className="mt-0.5 text-[11px] text-slate-500">{sub}</div> : null}
    </div>
  );
}
