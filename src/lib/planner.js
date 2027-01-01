// BusMitra · routing + simulation helpers built on the mock transit dataset.
import {
  routes,
  stops,
  vehicles,
  crowdReports,
} from "../data/transitData.js";

export const stopById = Object.fromEntries(stops.map((s) => [s.id, s]));
export const routeById = Object.fromEntries(routes.map((r) => [r.id, r]));

export const LEVEL_SCORE = { Low: 1, Moderate: 2, High: 3 };
export const CROWD_COLORS = {
  Low: "#10b981",
  Moderate: "#f59e0b",
  High: "#f43f5e",
};

const AVG_SPEED_KMH = 18;
const DWELL_MIN = 0.8;

export function getStop(id) {
  return stopById[id];
}

export function getRoute(id) {
  return routeById[id];
}

export function haversineKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function routeCrowd(routeId) {
  const route = getRoute(routeId);
  if (!route) return { level: "Low", score: 1 };
  const reports = crowdReports.filter((c) => c.routeCode === route.code);
  if (!reports.length) return { level: "Low", score: 1 };
  const score =
    reports.reduce((sum, r) => sum + (LEVEL_SCORE[r.crowdLevel] || 1), 0) /
    reports.length;
  return {
    level: score < 1.8 ? "Low" : score < 2.4 ? "Moderate" : "High",
    score: +score.toFixed(2),
    reports: reports.length,
  };
}

export function stopCrowd(stopId) {
  const stop = getStop(stopId);
  if (!stop) return "Low";
  const reports = crowdReports.filter((c) =>
    stop.name.toLowerCase().includes(c.stopName.toLowerCase()) ||
    c.stopName.toLowerCase().includes(stop.name.split(" ")[0].toLowerCase())
  );
  if (!reports.length) return "Low";
  const score =
    reports.reduce((sum, r) => sum + (LEVEL_SCORE[r.crowdLevel] || 1), 0) /
    reports.length;
  return score < 1.8 ? "Low" : score < 2.4 ? "Moderate" : "High";
}

export function crowdHotspots() {
  const map = new Map();
  for (const report of crowdReports) {
    const cur = map.get(report.stopName) || {
      stopName: report.stopName,
      count: 0,
      score: 0,
      routes: new Set(),
      latest: "",
    };
    cur.count += 1;
    cur.score += LEVEL_SCORE[report.crowdLevel] || 1;
    cur.routes.add(report.routeCode);
    if (!cur.latest || report.time > cur.latest) cur.latest = report.time;
    map.set(report.stopName, cur);
  }
  return [...map.values()]
    .map((h) => ({
      ...h,
      routes: [...h.routes],
      avg: h.score / h.count,
      level: h.score / h.count < 1.8 ? "Low" : h.score / h.count < 2.4 ? "Moderate" : "High",
    }))
    .sort((a, b) => b.avg - a.avg || b.count - a.count);
}

function rideMinutes(route, a, b) {
  const ia = route.stopIds.indexOf(a);
  const ib = route.stopIds.indexOf(b);
  if (ia === -1 || ib === -1) return 0;
  const [lo, hi] = ia < ib ? [ia, ib] : [ib, ia];
  let km = 0;
  for (let i = lo; i < hi; i++) {
    km += haversineKm(getStop(route.stopIds[i]), getStop(route.stopIds[i + 1]));
  }
  const hops = hi - lo;
  return Math.max(3, Math.round((km / AVG_SPEED_KMH) * 60 + hops * DWELL_MIN));
}

function buildJourney(legSpecs, now) {
  const legs = legSpecs.map((spec) => {
    const route = getRoute(spec.routeId);
    const from = route.stopIds.indexOf(spec.board);
    const to = route.stopIds.indexOf(spec.alight);
    return {
      routeId: spec.routeId,
      boardStopId: spec.board,
      alightStopId: spec.alight,
      routeCode: route.code,
      routeName: route.name,
      color: route.color,
      minutes: rideMinutes(route, spec.board, spec.alight),
      stops: Math.abs(to - from),
    };
  });

  const ride = legs.reduce((sum, leg) => sum + leg.minutes, 0);
  let wait = Math.round(getRoute(legs[0].routeId).frequencyMins / 2);
  for (let i = 1; i < legs.length; i++) {
    wait += 4 + Math.round(getRoute(legs[i].routeId).frequencyMins / 2);
  }

  const transfers = legs.length - 1;
  const totalMinutes = ride + wait;
  const avgCrowd =
    legs.reduce((sum, leg) => sum + routeCrowd(leg.routeId).score, 0) / legs.length;
  const crowdLevel = avgCrowd < 1.8 ? "Low" : avgCrowd < 2.4 ? "Moderate" : "High";
  const fare = legs.reduce(
    (sum, leg) => sum + getRoute(leg.routeId).fareBase + Math.max(0, leg.stops - 1) * 2,
    0
  );

  const departure = new Date(now.getTime() + Math.round(getRoute(legs[0].routeId).frequencyMins / 2) * 60000);
  const arrival = new Date(now.getTime() + totalMinutes * 60000);

  return {
    id: legs.map((l) => `${l.routeId}:${l.boardStopId}-${l.alightStopId}`).join("|"),
    legs,
    transfers,
    rideMinutes: ride,
    waitMinutes: wait,
    totalMinutes,
    fare,
    crowdLevel,
    crowdScore: +avgCrowd.toFixed(2),
    departure,
    arrival,
    recommended: false,
  };
}

export function planJourneys(fromId, toId, { now = new Date() } = {}) {
  if (!fromId || !toId || fromId === toId) return [];
  const candidates = [];

  for (const ra of routes) {
    const ia = ra.stopIds.indexOf(fromId);
    if (ia === -1) continue;
    for (const rb of routes) {
      const ib = rb.stopIds.indexOf(toId);
      if (ib === -1) continue;

      if (ra.id === rb.id) {
        if (ia < ib) {
          candidates.push(
            buildJourney([{ routeId: ra.id, board: fromId, alight: toId }], now)
          );
        }
        continue;
      }

      for (let ti = ia + 1; ti < ra.stopIds.length; ti++) {
        const transferStop = ra.stopIds[ti];
        const tj = rb.stopIds.indexOf(transferStop);
        if (tj === -1 || tj >= ib) continue;
        candidates.push(
          buildJourney(
            [
              { routeId: ra.id, board: fromId, alight: transferStop },
              { routeId: rb.id, board: transferStop, alight: toId },
            ],
            now
          )
        );
      }
    }
  }

  // Keep the fastest variant of each route sequence, then rank.
  const bySequence = new Map();
  for (const c of candidates) {
    const key = c.legs.map((l) => l.routeId).join(">");
    const current = bySequence.get(key);
    if (!current || c.totalMinutes < current.totalMinutes) bySequence.set(key, c);
  }

  const top = [...bySequence.values()]
    .sort((a, b) => a.totalMinutes - b.totalMinutes || a.transfers - b.transfers)
    .slice(0, 3);

  if (top.length) {
    let bestIdx = 0;
    let bestScore = Infinity;
    top.forEach((j, idx) => {
      const score =
        j.totalMinutes + j.transfers * 5 + (LEVEL_SCORE[j.crowdLevel] - 1) * 4;
      if (score < bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    });
    top[bestIdx].recommended = true;
  }
  return top;
}

export function journeyRationale(journey, fastest) {
  const parts = [];
  if (journey.transfers === 0) parts.push("direct, no transfers");
  else parts.push(`${journey.transfers} transfer${journey.transfers > 1 ? "s" : ""}`);
  if (fastest) parts.push("fastest option");
  if (journey.crowdLevel === "Low") parts.push("light crowding");
  if (journey.crowdLevel === "High") parts.push("busy at this hour");
  return parts.join(" · ");
}

export function routeSchedule(routeId) {
  const route = getRoute(routeId);
  if (!route) return [];
  let mins = 0;
  return route.stopIds.map((stopId, i) => {
    if (i > 0) mins += rideMinutes(route, route.stopIds[i - 1], stopId);
    return {
      stopId,
      stop: getStop(stopId),
      mins,
      fare: route.fareBase + i * 2,
    };
  });
}

export function upcomingDepartures(stopId) {
  const now = new Date();
  return routes
    .filter((r) => r.stopIds.includes(stopId))
    .map((route) => {
      const offset = now.getMinutes() % route.frequencyMins;
      const nextIn = route.frequencyMins - offset;
      return {
        route,
        nextIn,
        toward: getStop(route.stopIds[route.stopIds.length - 1]).name,
        crowd: routeCrowd(route.id),
      };
    })
    .sort((a, b) => a.nextIn - b.nextIn);
}

// --- live simulation helpers -------------------------------------------------

export function routePoints(route) {
  return route.stopIds.map((id) => [getStop(id).lat, getStop(id).lng]);
}

export function pointAlongRoute(route, progress) {
  const pts = routePoints(route);
  if (pts.length < 2) return pts[0] || [22.5726, 88.3639];
  const scaled = Math.min(Math.max(progress, 0), 1) * (pts.length - 1);
  const seg = Math.min(Math.floor(scaled), pts.length - 2);
  const t = scaled - seg;
  const [aLat, aLng] = pts[seg];
  const [bLat, bLng] = pts[seg + 1];
  return [aLat + (bLat - aLat) * t, aLng + (bLng - aLng) * t];
}

export function nextStopIndex(route, progress) {
  const n = route.stopIds.length;
  return Math.min(Math.floor(progress * (n - 1)) + 1, n - 1);
}

export function vehicleStatus(delayMinutes) {
  if (delayMinutes <= -1) return "Early";
  if (delayMinutes >= 2) return "Delayed";
  return "On Time";
}

export function vehiclePosition(vehicle) {
  const route = getRoute(vehicle.routeId);
  if (!route) return [22.5726, 88.3639];
  return pointAlongRoute(route, vehicle.progress);
}

export function vehicleNextStop(vehicle) {
  const route = getRoute(vehicle.routeId);
  if (!route) return null;
  return getStop(route.stopIds[nextStopIndex(route, vehicle.progress)]);
}

export function tickVehicle(vehicle) {
  const route = getRoute(vehicle.routeId);
  // Faster buses advance a little quicker, with per-tick jitter so the
  // fleet spreads out organically instead of moving in lockstep.
  const delta = (0.0036 + vehicle.speed / 6200) * (0.85 + Math.random() * 0.3);
  const drift = Math.round((Math.random() - 0.5) * 2);
  const roll = Math.random();
  const delayStep = roll < 0.08 ? 1 : roll < 0.14 ? -1 : 0;
  return {
    ...vehicle,
    progress: (vehicle.progress + delta) % 1,
    speed: Math.min(45, Math.max(12, vehicle.speed + drift)),
    delayMinutes: Math.max(-2, Math.min(12, vehicle.delayMinutes + delayStep)),
    crowd: route ? routeCrowd(route.id).level : vehicle.crowd,
  };
}

export function seedVehicles() {
  return vehicles.map((v) => {
    const route = getRoute(v.routeId);
    return { ...v, crowd: route ? routeCrowd(route.id).level : v.crowd };
  });
}

export function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatDuration(mins) {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

export function estimateFare(fromId, toId, klassMultiplier = 1, passengers = 1, discount = 0) {
  if (!fromId || !toId) return 0;
  const journeys = planJourneys(fromId, toId);
  const base = journeys.length ? journeys[0].fare : 10;
  return Math.max(
    5,
    Math.round(base * klassMultiplier * passengers * (1 - discount))
  );
}
