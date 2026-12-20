import { CROWD_COLORS } from "../lib/planner";

// Crowd level is a status, not decoration: white chip, hairline border, colored dot.
const CROWD_STYLES = {
  Low: "border-emerald-600/25 text-emerald-700",
  Moderate: "border-amber-600/25 text-amber-700",
  High: "border-rose-600/25 text-rose-700",
};

export function CrowdBadge({ level, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border bg-white px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${CROWD_STYLES[level] || CROWD_STYLES.Low} ${className}`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: CROWD_COLORS[level] || CROWD_COLORS.Low }}
      />
      {level}
    </span>
  );
}

const STATUS_STYLES = {
  "On Time": "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Delayed: "bg-rose-50 text-rose-700 ring-rose-600/20",
  Early: "bg-amber-50 text-amber-700 ring-amber-600/20",
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ring-1 ring-inset ${STATUS_STYLES[status] || STATUS_STYLES["On Time"]}`}
    >
      {status}
    </span>
  );
}

// A signboard-style route plate: white plate, framed in the route colour.
export function RouteChip({ code, color, className = "" }) {
  return (
    <span
      className={`route-plate ${className}`}
      style={color ? { borderColor: color, color } : undefined}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
      {code}
    </span>
  );
}

export function SectionHeading({ icon: Icon, eyebrow, title, right }) {
  return (
    <div className="flex items-end justify-between gap-3 border-b border-slate-200 pb-2">
      <div>
        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-livery-600">
          {Icon ? <Icon size={12} /> : null}
          {eyebrow}
        </div>
        <h2 className="mt-0.5 text-base font-bold tracking-tight text-ink">{title}</h2>
      </div>
      {right}
    </div>
  );
}

export function KpiCard({ icon: Icon, label, value, sub, tone = "livery" }) {
  const tones = {
    livery: "bg-livery-50 text-livery-600",
    emerald: "bg-emerald-50 text-emerald-700",
    blue: "bg-livery-50 text-livery-600",
    amber: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-700",
    slate: "bg-slate-100 text-slate-600",
  };
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-soft">
          {label}
        </span>
        <span className={`flex h-7 w-7 items-center justify-center rounded-md ${tones[tone] || tones.livery}`}>
          <Icon size={14} />
        </span>
      </div>
      <div className="mt-2 text-2xl font-extrabold tabular-nums tracking-tight text-ink">{value}</div>
      {sub ? <div className="mt-0.5 text-[11px] text-ink-soft">{sub}</div> : null}
    </div>
  );
}
