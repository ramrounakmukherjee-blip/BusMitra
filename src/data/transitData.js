// BusMitra · simulated GTFS-lite dataset for Kolkata.
// Everything here is deterministic mock data so the demo works without network.

export const city = { name: "Kolkata", center: [22.5726, 88.3639] };

export const stops = [
  { id: "ST-ESP", name: "Esplanade", lat: 22.5645, lng: 88.351 },
  { id: "ST-NEW", name: "New Market", lat: 22.5601, lng: 88.3524 },
  { id: "ST-PRK", name: "Park Street", lat: 22.554, lng: 88.3512 },
  { id: "ST-VIC", name: "Victoria Memorial", lat: 22.5448, lng: 88.3426 },
  { id: "ST-KAL", name: "Kalighat", lat: 22.52, lng: 88.343 },
  { id: "ST-GRH", name: "Gariahat", lat: 22.5186, lng: 88.365 },
  { id: "ST-HWH", name: "Howrah Station", lat: 22.5839, lng: 88.3426 },
  { id: "ST-CEN", name: "Central Metro", lat: 22.5722, lng: 88.358 },
  { id: "ST-BGN", name: "Ballygunge", lat: 22.528, lng: 88.3652 },
  { id: "ST-SC", name: "Science City", lat: 22.5408, lng: 88.3955 },
  { id: "ST-SLD", name: "Sealdah Station", lat: 22.5675, lng: 88.37 },
  { id: "ST-ULT", name: "Ultadanga", lat: 22.59, lng: 88.389 },
  { id: "ST-SYB", name: "Shyambazar", lat: 22.601, lng: 88.369 },
  { id: "ST-SLC", name: "Salt Lake Sector V", lat: 22.5726, lng: 88.431 },
];

export const routes = [
  {
    id: "R1",
    code: "AC-12",
    name: "Esplanade ↔ Gariahat",
    color: "#1d4f91",
    stopIds: ["ST-ESP", "ST-NEW", "ST-PRK", "ST-VIC", "ST-KAL", "ST-GRH"],
    frequencyMins: 8,
    fareBase: 12,
    mode: "AC Bus",
  },
  {
    id: "R2",
    code: "S-7",
    name: "Howrah ↔ Science City",
    color: "#2563eb",
    stopIds: ["ST-HWH", "ST-CEN", "ST-ESP", "ST-PRK", "ST-BGN", "ST-SC"],
    frequencyMins: 10,
    fareBase: 10,
    mode: "City Bus",
  },
  {
    id: "R3",
    code: "M-3",
    name: "Sealdah ↔ Park Street",
    color: "#d97706",
    stopIds: ["ST-SLD", "ST-ULT", "ST-SYB", "ST-CEN", "ST-ESP", "ST-PRK"],
    frequencyMins: 12,
    fareBase: 10,
    mode: "Metro feeder",
  },
  {
    id: "R4",
    code: "WB-15",
    name: "Shyambazar ↔ Gariahat",
    color: "#7c3aed",
    stopIds: ["ST-SYB", "ST-ULT", "ST-SLC", "ST-SC", "ST-BGN", "ST-GRH"],
    frequencyMins: 9,
    fareBase: 11,
    mode: "City Bus",
  },
];

export const vehicles = [
  // R1 · AC-12 (AC Bus) — 7 services
  { id: "WB-04A-4821", routeId: "R1", progress: 0.18, speed: 32, delayMinutes: 0, crowd: "Moderate", type: "AC Bus" },
  { id: "WB-04B-1190", routeId: "R1", progress: 0.62, speed: 27, delayMinutes: 4, crowd: "High", type: "AC Bus" },
  { id: "WB-04C-7745", routeId: "R1", progress: 0.05, speed: 35, delayMinutes: 0, crowd: "Low", type: "AC Bus" },
  { id: "WB-04D-2283", routeId: "R1", progress: 0.33, speed: 29, delayMinutes: 2, crowd: "Moderate", type: "AC Bus" },
  { id: "WB-04E-9016", routeId: "R1", progress: 0.47, speed: 31, delayMinutes: 1, crowd: "Moderate", type: "AC Bus" },
  { id: "WB-04F-3562", routeId: "R1", progress: 0.76, speed: 26, delayMinutes: 5, crowd: "High", type: "AC Bus" },
  { id: "WB-04G-6094", routeId: "R1", progress: 0.90, speed: 33, delayMinutes: -1, crowd: "Low", type: "AC Bus" },

  // R2 · S-7 (City Bus) — 7 services
  { id: "WB-07C-3305", routeId: "R2", progress: 0.31, speed: 24, delayMinutes: 2, crowd: "High", type: "City Bus" },
  { id: "WB-07D-8842", routeId: "R2", progress: 0.78, speed: 36, delayMinutes: -1, crowd: "Moderate", type: "City Bus" },
  { id: "WB-07E-1458", routeId: "R2", progress: 0.07, speed: 30, delayMinutes: 0, crowd: "Low", type: "City Bus" },
  { id: "WB-07F-5173", routeId: "R2", progress: 0.20, speed: 28, delayMinutes: 1, crowd: "Low", type: "City Bus" },
  { id: "WB-07G-9620", routeId: "R2", progress: 0.46, speed: 25, delayMinutes: 3, crowd: "Moderate", type: "City Bus" },
  { id: "WB-07H-4091", routeId: "R2", progress: 0.61, speed: 33, delayMinutes: 0, crowd: "Moderate", type: "City Bus" },
  { id: "WB-07J-2386", routeId: "R2", progress: 0.91, speed: 29, delayMinutes: 6, crowd: "High", type: "City Bus" },

  // R3 · M-3 (Metro feeder) — 7 services
  { id: "WB-11E-2047", routeId: "R3", progress: 0.45, speed: 30, delayMinutes: 0, crowd: "Low", type: "Metro feeder" },
  { id: "WB-11F-7358", routeId: "R3", progress: 0.05, speed: 26, delayMinutes: 1, crowd: "Low", type: "Metro feeder" },
  { id: "WB-11G-1892", routeId: "R3", progress: 0.18, speed: 32, delayMinutes: 0, crowd: "Low", type: "Metro feeder" },
  { id: "WB-11H-6407", routeId: "R3", progress: 0.30, speed: 28, delayMinutes: 2, crowd: "Moderate", type: "Metro feeder" },
  { id: "WB-11J-4729", routeId: "R3", progress: 0.59, speed: 31, delayMinutes: 0, crowd: "Low", type: "Metro feeder" },
  { id: "WB-11K-8530", routeId: "R3", progress: 0.73, speed: 27, delayMinutes: 4, crowd: "Moderate", type: "Metro feeder" },
  { id: "WB-11L-3164", routeId: "R3", progress: 0.88, speed: 34, delayMinutes: -1, crowd: "Low", type: "Metro feeder" },

  // R4 · WB-15 (City Bus) — 7 services
  { id: "WB-15F-6714", routeId: "R4", progress: 0.09, speed: 21, delayMinutes: 7, crowd: "Moderate", type: "City Bus" },
  { id: "WB-15G-5208", routeId: "R4", progress: 0.23, speed: 29, delayMinutes: 1, crowd: "Low", type: "City Bus" },
  { id: "WB-15H-9471", routeId: "R4", progress: 0.37, speed: 26, delayMinutes: 2, crowd: "Moderate", type: "City Bus" },
  { id: "WB-15J-1635", routeId: "R4", progress: 0.51, speed: 31, delayMinutes: 0, crowd: "Moderate", type: "City Bus" },
  { id: "WB-15K-7820", routeId: "R4", progress: 0.65, speed: 24, delayMinutes: 3, crowd: "High", type: "City Bus" },
  { id: "WB-15L-4096", routeId: "R4", progress: 0.79, speed: 30, delayMinutes: 0, crowd: "Moderate", type: "City Bus" },
  { id: "WB-15M-2517", routeId: "R4", progress: 0.93, speed: 28, delayMinutes: 5, crowd: "Low", type: "City Bus" },
];

export const crowdReports = [
  { id: 1, stopName: "Esplanade", routeCode: "AC-12", crowdLevel: "High", time: "08:40", note: "Office rush, long queue" },
  { id: 2, stopName: "Park Street", routeCode: "AC-12", crowdLevel: "Moderate", time: "09:05", note: "Steady boarding" },
  { id: 3, stopName: "Howrah Station", routeCode: "S-7", crowdLevel: "High", time: "09:15", note: "Platform overflow" },
  { id: 4, stopName: "Ballygunge", routeCode: "S-7", crowdLevel: "Moderate", time: "18:20", note: "Evening return peak" },
  { id: 5, stopName: "Sealdah Station", routeCode: "M-3", crowdLevel: "Low", time: "07:50", note: "Comfortable standing" },
  { id: 6, stopName: "Shyambazar", routeCode: "M-3", crowdLevel: "Moderate", time: "08:55", note: "Market crowd" },
  { id: 7, stopName: "Salt Lake Sector V", routeCode: "WB-15", crowdLevel: "High", time: "18:45", note: "Tech-park exit rush" },
  { id: 8, stopName: "Gariahat", routeCode: "WB-15", crowdLevel: "Low", time: "19:10", note: "Seats available" },
];

export const punctualityWeek = [
  { day: "Mon", onTime: 82, early: 6, delayed: 12 },
  { day: "Tue", onTime: 86, early: 5, delayed: 9 },
  { day: "Wed", onTime: 79, early: 7, delayed: 14 },
  { day: "Thu", onTime: 88, early: 4, delayed: 8 },
  { day: "Fri", onTime: 74, early: 5, delayed: 21 },
  { day: "Sat", onTime: 90, early: 6, delayed: 4 },
  { day: "Sun", onTime: 93, early: 4, delayed: 3 },
];

export const serviceSummary = {
  activeVehicles: vehicles.length,
  scheduledTrips: 176,
  onTimePct: 84,
  earlyPct: 5,
  delayedPct: 11,
  avgDelayMins: 3.4,
  dailyRiders: "48.2k",
};

export const languages = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "bn", label: "বাংলা" },
];

export const ticketClasses = [
  { id: "regular", label: "Regular", multiplier: 1 },
  { id: "ac", label: "AC", multiplier: 1.4 },
  { id: "express", label: "Express", multiplier: 1.8 },
];

export const concessions = [
  { id: "none", label: "None", discount: 0 },
  { id: "student", label: "Student", discount: 0.25 },
  { id: "senior", label: "Senior citizen", discount: 0.5 },
];
