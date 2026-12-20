// BusMitra · data access.
// Tickets are cached locally so the demo never fails, and mirrored to
// Cloudflare D1 through Pages Functions whenever the API is reachable.

const LS_KEY = "busmitra.tickets.v1";

export function readLocalTickets() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : null;
  } catch {
    return null;
  }
}

export function writeLocalTickets(list) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  } catch {
    /* storage disabled · demo still works in memory */
  }
}

export function seedTickets() {
  const now = Date.now();
  const seed = [
    {
      id: "TKT-DEMO2048",
      user_name: "Guest Commuter",
      origin: "Esplanade",
      destination: "Gariahat",
      route_code: "AC-12",
      ticket_type: "SINGLE",
      klass: "AC",
      passengers: 1,
      concession: "None",
      fare: 24,
      status: "ACTIVE",
      qr_code_data: JSON.stringify({
        ticketId: "TKT-DEMO2048",
        route_code: "AC-12",
        origin: "Esplanade",
        destination: "Gariahat",
        passengers: 1,
      }),
      created_at: new Date(now - 1000 * 60 * 26).toISOString(),
    },
    {
      id: "TKT-DEMO7731",
      user_name: "Guest Commuter",
      origin: "Howrah Station",
      destination: "Ballygunge",
      route_code: "S-7",
      ticket_type: "RETURN",
      klass: "Regular",
      passengers: 2,
      concession: "Student",
      fare: 22,
      status: "USED",
      qr_code_data: JSON.stringify({
        ticketId: "TKT-DEMO7731",
        route_code: "S-7",
        origin: "Howrah Station",
        destination: "Ballygunge",
        passengers: 2,
      }),
      created_at: new Date(now - 1000 * 60 * 60 * 20).toISOString(),
      used_at: new Date(now - 1000 * 60 * 60 * 19).toISOString(),
    },
  ];
  writeLocalTickets(seed);
  return seed;
}

export async function fetchServerTickets() {
  try {
    const res = await fetch("/api/tickets", { headers: { accept: "application/json" } });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.tickets) ? data.tickets : [];
  } catch {
    return [];
  }
}

function localTicketFrom(input) {
  const id = `TKT-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
  const qr = JSON.stringify({
    ticketId: id,
    route_code: input.route_code,
    origin: input.origin,
    destination: input.destination,
    passengers: input.passengers,
    fare: input.fare,
  });
  return {
    id,
    user_name: input.user_name || "Guest Commuter",
    origin: input.origin,
    destination: input.destination,
    route_code: input.route_code,
    ticket_type: input.ticket_type || "SINGLE",
    klass: input.klass || "Regular",
    passengers: input.passengers || 1,
    concession: input.concession || "None",
    fare: input.fare || 0,
    status: "ACTIVE",
    qr_code_data: qr,
    created_at: new Date().toISOString(),
  };
}

export async function bookTicket(input) {
  let remote = null;
  try {
    const res = await fetch("/api/book", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    if (res.ok) {
      const data = await res.json();
      remote = data.ticket || null;
    }
  } catch {
    /* offline · local ticket below keeps the demo alive */
  }

  const ticket = remote
    ? {
        ...localTicketFrom(input),
        ...remote,
        klass: input.klass,
        concession: input.concession,
        created_at: remote.created_at || new Date().toISOString(),
      }
    : localTicketFrom(input);

  const list = readLocalTickets() || [];
  writeLocalTickets([ticket, ...list]);
  return ticket;
}

export async function markTicketUsed(id) {
  const list = readLocalTickets() || [];
  const next = list.map((t) =>
    t.id === id
      ? { ...t, status: "USED", used_at: new Date().toISOString() }
      : t
  );
  writeLocalTickets(next);
  try {
    await fetch(`/api/tickets/${encodeURIComponent(id)}`, { method: "PATCH" });
  } catch {
    /* conductor mode still works offline */
  }
  return next;
}

// --- optional server-side LLM proxy -----------------------------------------

let serverAIState = "unknown"; // unknown · on · off

const langNames = { en: "English", hi: "Hindi", bn: "Bengali" };

export async function askServerAI(query, lang, context) {
  if (serverAIState === "off") return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query, lang: langNames[lang] || "English", context }),
      signal: controller.signal,
    });
    if (!res.ok) {
      serverAIState = "off";
      return null;
    }
    const data = await res.json();
    serverAIState = "on";
    return data.text || null;
  } catch {
    serverAIState = "off";
    return null;
  } finally {
    clearTimeout(timer);
  }
}
