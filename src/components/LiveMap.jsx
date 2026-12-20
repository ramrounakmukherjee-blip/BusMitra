import { useEffect, useMemo, useState } from "react";
import L from "leaflet";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import {
  Bus,
  ChevronDown,
  ChevronUp,
  Gauge,
  MapPin,
  Navigation,
  Radio,
  Sparkles,
  Timer,
  Users,
  X,
} from "lucide-react";
import { city, stops } from "../data/transitData";
import {
  CROWD_COLORS,
  getRoute,
  getStop,
  routePoints,
  routeSchedule,
  seedVehicles,
  stopCrowd,
  tickVehicle,
  vehicleNextStop,
  vehiclePosition,
  vehicleStatus,
} from "../lib/planner";
import { StatusBadge } from "./ui";

const iconCache = new Map();

function vehicleIcon(color) {
  if (!iconCache.has(color)) {
    iconCache.set(
      color,
      L.divIcon({
        className: "",
        html: `<div class="vehicle-marker" style="background:${color}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/>
            <path d="M18 18h2a1 1 0 0 0 1-1v-3.3a2 2 0 0 0-.6-1.4L18 9.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10"/>
            <circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>
          </svg>
        </div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      })
    );
  }
  return iconCache.get(color);
}

function FitRoute({ routeId }) {
  const map = useMap();
  useEffect(() => {
    const pts =
      routeId === "all"
        ? stops.map((s) => [s.lat, s.lng])
        : getRoute(routeId).stopIds.map((id) => {
            const s = getStop(id);
            return [s.lat, s.lng];
          });
    if (pts.length === 1) map.setView(pts[0], 13);
    else map.fitBounds(pts, { padding: [40, 40] });
  }, [routeId, map]);
  return null;
}

export default function LiveMap({ initialRouteId, onAskAI }) {
  const [routeId, setRouteId] = useState(initialRouteId || "all");
  const [fleet, setFleet] = useState(() => seedVehicles());
  const [selectedId, setSelectedId] = useState(null);
  const [showStops, setShowStops] = useState(true);

  useEffect(() => {
    if (initialRouteId) setRouteId(initialRouteId);
  }, [initialRouteId]);

  useEffect(() => {
    const timer = setInterval(() => {
      setFleet((prev) => prev.map(tickVehicle));
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setSelectedId(null);
  }, [routeId]);

  const visibleFleet = useMemo(
    () => (routeId === "all" ? fleet : fleet.filter((v) => v.routeId === routeId)),
    [fleet, routeId]
  );

  const selected = fleet.find((v) => v.id === selectedId) || null;
  const selectedRoute = selected ? getRoute(selected.routeId) : null;
  const nextStop = selected ? vehicleNextStop(selected) : null;
  const status = selected ? vehicleStatus(selected.delayMinutes) : "On Time";
  const nextIdx = selected && selectedRoute
    ? Math.min(
        Math.floor(selected.progress * (selectedRoute.stopIds.length - 1)) + 1,
        selectedRoute.stopIds.length - 1
      )
    : 0;
  const totalRouteMins = selectedRoute
    ? routeSchedule(selectedRoute.id).at(-1)?.mins || 20
    : 20;
  const eta = selected
    ? Math.max(
        1,
        Math.round(
          (nextIdx / (selectedRoute.stopIds.length - 1) - selected.progress) *
            totalRouteMins
        )
      )
    : 0;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-white px-3 py-2.5">
        <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <Radio size={12} className="text-emerald-600" /> Live network
        </span>
        <button
          onClick={() => setRouteId("all")}
          className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
            routeId === "all"
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          All routes
        </button>
        {["R1", "R2", "R3", "R4"].map((id) => {
          const r = getRoute(id);
          const active = routeId === id;
          return (
            <button
              key={id}
              onClick={() => setRouteId(id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                active ? "text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
              style={active ? { background: r.color } : undefined}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: active ? "#fff" : r.color }}
              />
              {r.code}
            </button>
          );
        })}
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          {visibleFleet.length} vehicles moving
        </span>
      </div>

      <div className="relative min-h-0 flex-1">
        <MapContainer
          center={city.center}
          zoom={12}
          className="h-full w-full"
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <FitRoute routeId={routeId} />

          {["R1", "R2", "R3", "R4"].map((id) => {
            const route = getRoute(id);
            const isSelected = routeId === id;
            const isMuted = routeId !== "all" && !isSelected;
            return (
              <Polyline
                key={id}
                positions={routePoints(route)}
                pathOptions={{
                  color: route.color,
                  weight: isSelected ? 5 : 3,
                  opacity: isMuted ? 0.12 : isSelected ? 0.95 : 0.65,
                }}
              />
            );
          })}

          {stops.map((s) => {
            const level = stopCrowd(s.id);
            const serving = ["R1", "R2", "R3", "R4"]
              .map(getRoute)
              .filter((r) => r.stopIds.includes(s.id));
            return (
              <CircleMarker
                key={s.id}
                center={[s.lat, s.lng]}
                radius={6}
                pathOptions={{
                  color: "#fff",
                  weight: 2,
                  fillColor: CROWD_COLORS[level],
                  fillOpacity: 1,
                }}
              >
                <Popup>
                  <strong>{s.name}</strong>
                  <br />
                  Crowd: {level}
                  <br />
                  Routes: {serving.map((r) => r.code).join(", ") || "—"}
                </Popup>
              </CircleMarker>
            );
          })}

          {visibleFleet.map((v) => {
            const route = getRoute(v.routeId);
            return (
              <Marker
                key={v.id}
                position={vehiclePosition(v)}
                icon={vehicleIcon(route.color)}
                eventHandlers={{ click: () => setSelectedId(v.id) }}
              />
            );
          })}
        </MapContainer>

        {selected && selectedRoute && (
          <div className="fade-up absolute right-3 top-3 z-[1000] w-[21rem] max-w-[calc(100%-1.5rem)] overflow-hidden rounded-2xl bg-slate-900 text-white shadow-2xl ring-1 ring-white/10">
            <div className="flex items-start justify-between gap-2 border-b border-white/10 px-4 py-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: selectedRoute.color }}
                  />
                  <span className="text-sm font-bold">{selectedRoute.code}</span>
                  <StatusBadge status={status} />
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  {selected.id} · {selectedRoute.mode}
                </div>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                aria-label="Close vehicle details"
                className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X size={14} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-px bg-white/10">
              <Metric icon={Navigation} label="Next stop" value={nextStop?.name || "—"} />
              <Metric icon={Timer} label="ETA" value={`${eta} min`} />
              <Metric icon={Gauge} label="Speed" value={`${selected.speed} km/h`} />
              <Metric icon={Users} label="Crowd" value={selected.crowd} />
            </div>

            <div className="px-4 py-3">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>{getStop(selectedRoute.stopIds[0]).name}</span>
                <span>{getStop(selectedRoute.stopIds.at(-1)).name}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-700"
                  style={{ width: `${Math.round(selected.progress * 100)}%` }}
                />
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-slate-500">
                <span>Trip progress</span>
                <span>{Math.round(selected.progress * 100)}%</span>
              </div>
            </div>

            <div className="border-t border-white/10">
              <button
                onClick={() => setShowStops((s) => !s)}
                className="flex w-full items-center justify-between px-4 py-2.5 text-[11px] font-bold text-slate-300 transition hover:text-white"
              >
                <span>Route stops</span>
                {showStops ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              </button>
              {showStops && (
                <ol className="scrollbar-thin scrollbar-dark max-h-36 space-y-2 overflow-y-auto px-4 pb-3">
                  {selectedRoute.stopIds.map((id, i) => {
                    const isNext = nextStop?.id === id;
                    const passed = i < nextIdx;
                    return (
                      <li key={id} className="flex items-center gap-2 text-[11px]">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            isNext ? "bg-emerald-400" : passed ? "bg-slate-600" : "bg-slate-500"
                          }`}
                        />
                        <span
                          className={
                            isNext ? "font-semibold text-white" : "text-slate-400"
                          }
                        >
                          {getStop(id).name}
                        </span>
                        {isNext && (
                          <span className="ml-auto rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                            NEXT
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            <button
              onClick={() => onAskAI(`Is ${selectedRoute.code} crowded right now?`)}
              className="flex w-full items-center justify-center gap-1.5 border-t border-white/10 bg-emerald-600/90 px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-emerald-600"
            >
              <Sparkles size={12} /> Ask AI about this bus
            </button>
          </div>
        )}

        <div className="absolute bottom-3 left-3 z-[1000] flex items-center gap-3 rounded-xl bg-white/95 px-3 py-2 text-[10px] font-semibold text-slate-600 shadow-lg ring-1 ring-slate-900/5 backdrop-blur">
          <span className="text-slate-400">Crowd</span>
          {["Low", "Moderate", "High"].map((level) => (
            <span key={level} className="inline-flex items-center gap-1">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: CROWD_COLORS[level] }}
              />
              {level}
            </span>
          ))}
          <span className="ml-1 inline-flex items-center gap-1 text-slate-400">
            <Bus size={11} /> tap a bus
          </span>
        </div>

        <div className="absolute bottom-3 right-3 z-[1000] hidden items-center gap-1 rounded-xl bg-slate-900/90 px-2.5 py-2 text-[10px] font-semibold text-slate-300 shadow-lg backdrop-blur sm:flex">
          <MapPin size={11} className="text-emerald-400" /> {city.name} · demo GTFS
        </div>
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value }) {
  return (
    <div className="bg-slate-900 px-4 py-2.5">
      <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-slate-500">
        <Icon size={10} /> {label}
      </div>
      <div className="mt-0.5 truncate text-[12px] font-bold text-white">{value}</div>
    </div>
  );
}
