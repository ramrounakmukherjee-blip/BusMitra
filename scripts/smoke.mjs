// BusMitra · logic smoke test (no browser needed)
// Run: node scripts/smoke.mjs
import {
  getRoute,
  planJourneys,
  routeSchedule,
  seedVehicles,
  upcomingDepartures,
  vehicleNextStop,
  vehiclePosition,
} from "../src/lib/planner.js";
import { answerQuery } from "../src/lib/assistant.js";

let failures = 0;

function check(name, cond) {
  if (cond) {
    console.log("ok   ", name);
  } else {
    failures += 1;
    console.error("FAIL ", name);
  }
}

const pairs = [
  ["ST-HWH", "ST-GRH"],
  ["ST-ESP", "ST-GRH"],
  ["ST-SYB", "ST-KAL"],
  ["ST-SLD", "ST-SC"],
  ["ST-ESP", "ST-PRK"],
  ["ST-SLD", "ST-SLC"],
];

for (const [a, b] of pairs) {
  const options = planJourneys(a, b);
  check(`plan ${a} -> ${b} returns options`, options.length > 0);
  for (const o of options) {
    check(
      `legs of ${o.id} are fully populated`,
      o.legs.every(
        (l) =>
          l.boardStopId &&
          l.alightStopId &&
          l.routeCode &&
          Number.isFinite(l.minutes)
      )
    );
    check(
      `journey ${o.id} has finite totals`,
      Number.isFinite(o.totalMinutes) && Number.isFinite(o.fare) && Number.isFinite(o.crowdScore)
    );
  }
}

const queries = [
  "hello",
  "Which stops are crowded?",
  "Fastest route with fewer transfers from Howrah Station to Gariahat",
  "Explain my route",
  "Any delays right now?",
  "fare from Esplanade to Salt Lake",
  "Explain AC-12",
];

for (const q of queries) {
  for (const lang of ["en", "hi", "bn"]) {
    const res = answerQuery(q, lang);
    check(
      `assistant[${lang}] answers "${q.slice(0, 28)}"`,
      typeof res.text === "string" && res.text.length > 10
    );
    if (res.options) {
      check(
        `assistant[${lang}] route cards are valid`,
        res.options.every((o) => o.legs.every((l) => l.routeCode && l.boardStopId))
      );
    }
  }
}

const schedule = routeSchedule("R1");
check(
  "timetable covers every stop with times",
  schedule.length === getRoute("R1").stopIds.length &&
    schedule.every((r) => Number.isFinite(r.mins) && Number.isFinite(r.fare))
);

const departures = upcomingDepartures("ST-ESP");
check("live departures at Esplanade", departures.length > 0);

const fleet = seedVehicles();
check(
  "fleet simulation is valid",
  fleet.length === 6 &&
    fleet.every(
      (v) =>
        vehicleNextStop(v)?.name &&
        Array.isArray(vehiclePosition(v)) &&
        vehiclePosition(v).length === 2
    )
);

console.log(
  failures ? `\n${failures} failure(s)` : "\nAll smoke checks passed ✓"
);
process.exit(failures ? 1 : 0);
