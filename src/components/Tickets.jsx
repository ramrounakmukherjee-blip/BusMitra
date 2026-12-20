import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  ArrowUpDown,
  BadgeCheck,
  Bus,
  CalendarDays,
  Check,
  Minus,
  Plus,
  QrCode,
  ScanLine,
  Share2,
  Ticket as TicketIcon,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { concessions, routes, stops, ticketClasses } from "../data/transitData";
import { estimateFare, getRoute, getStop, planJourneys, routeCrowd } from "../lib/planner";
import {
  bookTicket,
  markTicketUsed,
  readLocalTickets,
  seedTickets,
} from "../lib/api";
import { CrowdBadge } from "./ui";

function formatWhen(iso) {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export default function Tickets() {
  const [tickets, setTickets] = useState(() => readLocalTickets() || seedTickets());
  const [bookingOpen, setBookingOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const active = tickets.filter((t) => t.status === "ACTIVE").length;

  function refresh() {
    setTickets(readLocalTickets() || []);
  }

  async function validate(id) {
    const next = await markTicketUsed(id);
    setTickets(next);
    setToast("Ticket validated · marked as USED");
  }

  async function share(t) {
    const url = `${window.location.origin}/track/${t.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setToast("Live trip link copied");
    } catch {
      setToast(`Trip link: ${url}`);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 p-4 md:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-livery-600">
            <TicketIcon size={13} /> Digital wallet
          </div>
          <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-ink">
            My tickets
          </h1>
          <p className="mt-0.5 text-xs text-ink-soft">
            QR passes stored on this device · validated by conductors in one tap
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-slate-700">
            <Wallet size={14} className="text-livery-600" /> ₹245
            <span className="font-medium text-slate-400">wallet</span>
          </div>
          <button
            onClick={() => setBookingOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-livery-600 px-4 py-2.5 text-[12px] font-bold text-white transition hover:bg-livery-700 active:scale-[0.98]"
          >
            <Plus size={14} /> Book ticket
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: TicketIcon, label: "Active passes", value: active, tone: "text-livery-600 bg-livery-50" },
          { icon: Users, label: "Total rides", value: tickets.length, tone: "text-teal-700 bg-teal-50" },
          { icon: Wallet, label: "Saved with passes", value: "₹86", tone: "text-amber-700 bg-amber-50" },
        ].map(({ icon: Icon, label, value, tone }) => (
          <div key={label} className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-3">
            <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${tone}`}>
              <Icon size={15} />
            </span>
            <div className="min-w-0">
              <div className="text-lg font-extrabold leading-tight text-slate-900">{value}</div>
              <div className="truncate text-[10px] font-medium text-slate-500">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {tickets.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-12 text-center">
          <QrCode className="mx-auto text-slate-300" size={30} />
          <p className="mt-2 text-sm font-semibold text-slate-700">No tickets yet</p>
          <p className="mt-1 text-xs text-slate-500">Book your first QR pass to get started.</p>
          <button
            onClick={() => setBookingOpen(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-livery-600 px-4 py-2 text-[12px] font-bold text-white hover:bg-livery-700"
          >
            <Plus size={14} /> Book ticket
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {tickets.map((t) => (
            <TicketCard key={t.id} ticket={t} onValidate={validate} onShare={share} />
          ))}
        </div>
      )}

      <p className="pb-2 text-center text-[10px] text-slate-400">
        Tickets are cached locally for offline demos and mirrored to Cloudflare D1 when the API is
        reachable.
      </p>

      {bookingOpen && (
        <BookingModal
          onClose={() => setBookingOpen(false)}
          onBooked={refresh}
        />
      )}

      {toast && (
        <div className="fade-up fixed bottom-5 left-1/2 z-[1300] -translate-x-1/2 rounded-md bg-ink px-4 py-2.5 text-[12px] font-semibold text-white shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
}

function StatusPill({ status }) {
  const styles = {
    ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    USED: "bg-slate-100 text-slate-500 ring-slate-400/20",
    CANCELLED: "bg-rose-50 text-rose-600 ring-rose-500/20",
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ring-1 ring-inset ${styles[status] || styles.USED}`}>
      {status}
    </span>
  );
}

function TicketCard({ ticket: t, onValidate, onShare }) {
  const route = routes.find((r) => r.code === t.route_code);
  const color = route?.color || "#059669";

  return (
    <article
      className={`flex flex-col rounded-lg border border-slate-200 bg-white p-4 transition hover:border-livery-300 ${
        t.status === "USED" ? "opacity-75" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
            style={{ background: color }}
          >
            <Bus size={16} />
          </span>
          <div>
            <div className="text-sm font-extrabold leading-tight text-slate-900">{t.route_code}</div>
            <div className="text-[10px] font-medium text-slate-500">
              {t.ticket_type} · {t.klass || "Regular"}
            </div>
          </div>
        </div>
        <StatusPill status={t.status} />
      </div>

      <div className="mt-3 flex items-center gap-1.5 text-[12px] font-semibold text-slate-700">
        <span className="truncate">{t.origin}</span>
        <ArrowRight size={12} className="shrink-0 text-slate-400" />
        <span className="truncate">{t.destination}</span>
      </div>

      <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <Users size={10} /> {t.passengers} passenger{t.passengers > 1 ? "s" : ""}
        </span>
        <span className="inline-flex items-center gap-1">
          <CalendarDays size={10} /> {formatWhen(t.created_at)}
        </span>
        {t.concession && t.concession !== "None" && (
          <span className="rounded bg-livery-50 px-1.5 py-0.5 font-bold text-livery-700">
            {t.concession}
          </span>
        )}
      </div>

      <div className="relative my-3 border-t border-dashed border-slate-300">
        <span className="absolute -left-[24px] -top-2 h-4 w-4 rounded-full bg-paper" />
        <span className="absolute -right-[24px] -top-2 h-4 w-4 rounded-full bg-paper" />
      </div>

      <div className="flex items-center gap-3">
        <div
          className={`rounded-md border border-slate-100 bg-white p-1.5 ${
            t.status !== "ACTIVE" ? "opacity-40 grayscale" : ""
          }`}
        >
          <QRCodeSVG value={t.qr_code_data} size={78} level="M" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
            Fare paid
          </div>
          <div className="text-xl font-extrabold tabular-nums text-ink">₹{t.fare}</div>
          <div className="truncate font-mono text-[9px] text-slate-400">{t.id}</div>
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        {t.status === "ACTIVE" ? (
          <button
            onClick={() => onValidate(t.id)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-livery-600 px-3 py-2 text-[11px] font-bold text-white transition hover:bg-livery-700"
          >
            <ScanLine size={12} /> Validate (Conductor)
          </button>
        ) : (
          <div className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-slate-100 px-3 py-2 text-[11px] font-bold text-slate-400">
            <BadgeCheck size={12} /> {t.status === "USED" ? "Validated" : t.status}
          </div>
        )}
        <button
          onClick={() => onShare(t)}
          aria-label="Copy live trip link"
          className="inline-flex items-center justify-center rounded-md border border-slate-200 px-3 py-2 text-slate-600 transition hover:bg-slate-50"
        >
          <Share2 size={12} />
        </button>
      </div>
    </article>
  );
}

function BookingModal({ onClose, onBooked }) {
  const [fromId, setFromId] = useState("ST-ESP");
  const [toId, setToId] = useState("ST-SLC");
  const [passengers, setPassengers] = useState(1);
  const [klass, setKlass] = useState("regular");
  const [concession, setConcession] = useState("none");
  const [ticketType, setTicketType] = useState("SINGLE");
  const [booked, setBooked] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const klassDef = ticketClasses.find((k) => k.id === klass) || ticketClasses[0];
  const concessionDef = concessions.find((c) => c.id === concession) || concessions[0];
  const options = useMemo(() => planJourneys(fromId, toId), [fromId, toId]);
  const best = options[0];
  const servingRoute = best?.legs[0] ? getRoute(best.legs[0].routeId) : null;
  const crowd = servingRoute ? routeCrowd(servingRoute.id) : null;

  const baseFare = estimateFare(fromId, toId, klassDef.multiplier, passengers, concessionDef.discount);
  const fare = Math.max(5, Math.round(baseFare * (ticketType === "RETURN" ? 1.8 : 1)));

  function swap() {
    setFromId(toId);
    setToId(fromId);
  }

  async function submit() {
    setSubmitting(true);
    const ticket = await bookTicket({
      user_name: "Guest Commuter",
      origin: getStop(fromId).name,
      destination: getStop(toId).name,
      route_code: servingRoute?.code || "POINT-POINT",
      ticket_type: ticketType,
      passengers,
      klass: klassDef.label,
      concession: concessionDef.label,
      fare,
    });
    setSubmitting(false);
    setBooked(ticket);
    onBooked();
  }

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="fade-up max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-2xl">
        {booked ? (
          <div className="p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-livery-50 text-livery-700">
              <Check size={22} />
            </div>
            <h3 className="mt-3 text-lg font-extrabold text-ink">Ticket booked!</h3>
            <p className="text-xs text-slate-500">
              {booked.origin} → {booked.destination} · {booked.route_code}
            </p>
            <div className="mx-auto mt-4 w-fit rounded-lg border border-slate-200 bg-white p-3">
              <QRCodeSVG value={booked.qr_code_data} size={150} level="M" />
            </div>
            <div className="mt-3 text-2xl font-extrabold tabular-nums text-ink">₹{booked.fare}</div>
            <div className="mt-0.5 font-mono text-[10px] text-slate-400">
              {booked.id} · show this QR to the conductor
            </div>
            <button
              onClick={onClose}
              className="mt-5 w-full rounded-md bg-livery-600 py-2.5 text-sm font-bold text-white transition hover:bg-livery-700"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-livery-600">
                  <TicketIcon size={12} /> Instant QR pass
                </div>
                <h3 className="text-lg font-extrabold tracking-tight text-ink">
                  Book a ticket
                </h3>
              </div>
              <button
                onClick={onClose}
                aria-label="Close booking"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
                <ModalStopSelect label="From" value={fromId} onChange={setFromId} />
                <button
                  onClick={swap}
                  aria-label="Swap stops"
                  className="mb-1 flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:rotate-180 hover:border-livery-300 hover:text-livery-700"
                >
                  <ArrowUpDown size={13} />
                </button>
                <ModalStopSelect label="To" value={toId} onChange={setToId} />
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5">
                {best ? (
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    {best.legs.map((leg, i) => (
                      <span key={i} className="inline-flex items-center gap-1">
                        {i > 0 && <span className="text-slate-300">›</span>}
                        <span className="inline-flex items-center gap-1 rounded-md bg-white px-1.5 py-0.5 font-bold text-slate-700 ring-1 ring-slate-200">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ background: leg.color }}
                          />
                          {leg.routeCode}
                        </span>
                      </span>
                    ))}
                    <span className="text-slate-400">· {best.totalMinutes} min</span>
                    <span className="text-slate-400">
                      · {best.transfers ? `${best.transfers} transfer${best.transfers > 1 ? "s" : ""}` : "direct"}
                    </span>
                    {crowd && <CrowdBadge level={crowd.level} className="ml-auto" />}
                  </div>
                ) : (
                  <div className="text-[11px] font-medium text-slate-500">
                    No direct connection · point-to-point pass will be issued.
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Passengers</FieldLabel>
                  <div className="mt-1 flex items-center justify-between rounded-xl border border-slate-200 px-2 py-1.5">
                    <button
                      onClick={() => setPassengers((p) => Math.max(1, p - 1))}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
                      aria-label="Fewer passengers"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-sm font-extrabold text-slate-800">{passengers}</span>
                    <button
                      onClick={() => setPassengers((p) => Math.min(6, p + 1))}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
                      aria-label="More passengers"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
                <div>
                  <FieldLabel>Ticket type</FieldLabel>
                  <div className="mt-1 inline-flex w-full rounded-xl bg-slate-100 p-0.5">
                    {["SINGLE", "RETURN"].map((type) => (
                      <button
                        key={type}
                        onClick={() => setTicketType(type)}
                        className={`flex-1 rounded-lg py-1.5 text-[10px] font-bold transition ${
                          ticketType === type
                            ? "bg-white text-slate-800 shadow-sm"
                            : "text-slate-500"
                        }`}
                      >
                        {type === "SINGLE" ? "Single" : "Return"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <FieldLabel>Class</FieldLabel>
                <div className="mt-1 grid grid-cols-3 gap-1.5">
                  {ticketClasses.map((k) => (
                    <button
                      key={k.id}
                      onClick={() => setKlass(k.id)}
                      className={`rounded-md border px-2 py-2 text-[11px] font-bold transition ${
                        klass === k.id
                          ? "border-livery-500 bg-livery-50 text-livery-800"
                          : "border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {k.label}
                      <span className="block text-[9px] font-medium text-slate-400">
                        ×{k.multiplier}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <FieldLabel>Concession</FieldLabel>
                <div className="mt-1 flex gap-1.5">
                  {concessions.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setConcession(c.id)}
                      className={`flex-1 rounded-md border px-2 py-1.5 text-[10px] font-bold transition ${
                        concession === c.id
                          ? "border-livery-500 bg-livery-50 text-livery-800"
                          : "border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {c.label}
                      {c.discount > 0 && (
                        <span className="block text-[9px] font-medium text-slate-400">
                          −{c.discount * 100}%
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-3 text-[11px]">
                <div className="flex justify-between text-slate-500">
                  <span>
                    Base fare · {getStop(fromId).name} → {getStop(toId).name}
                  </span>
                  <span className="font-semibold text-slate-700">
                    ₹{estimateFare(fromId, toId)}
                  </span>
                </div>
                <div className="mt-1 flex justify-between text-slate-500">
                  <span>
                    {klassDef.label} class ×{klassDef.multiplier} · {passengers} passenger
                    {passengers > 1 ? "s" : ""}
                  </span>
                  <span className="font-semibold text-slate-700">
                    {concessionDef.discount > 0 ? `−${concessionDef.discount * 100}%` : "—"}
                  </span>
                </div>
                {ticketType === "RETURN" && (
                  <div className="mt-1 flex justify-between text-slate-500">
                    <span>Return pass (×1.8)</span>
                    <span className="font-semibold text-slate-700">applied</span>
                  </div>
                )}
                <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2">
                  <span className="text-sm font-extrabold text-slate-900">Total payable</span>
                  <span className="text-lg font-extrabold tabular-nums text-livery-700">₹{fare}</span>
                </div>
              </div>

              <button
                onClick={submit}
                disabled={submitting}
                className="flex w-full items-center justify-center gap-1.5 rounded-md bg-livery-600 py-3 text-sm font-bold text-white transition hover:bg-livery-700 disabled:opacity-60"
              >
                <QrCode size={15} />
                {submitting ? "Generating pass…" : `Pay ₹${fare} & generate QR`}
              </button>
              <p className="text-center text-[10px] text-slate-400">
                Mock UPI payment · no real money is charged
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function FieldLabel({ children }) {
  return (
    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
      {children}
    </span>
  );
}

function ModalStopSelect({ label, value, onChange }) {
  return (
    <label className="block">
      <FieldLabel>{label}</FieldLabel>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-[12px] font-semibold text-slate-800 outline-none focus:border-livery-400"
      >
        {stops.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
    </label>
  );
}
