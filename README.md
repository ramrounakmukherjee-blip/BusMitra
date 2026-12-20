# BusMitra

AI-powered smart transit & journey planner for Kolkata commuters, with a live fleet map, operator analytics, a multilingual AI assistant and QR ticket booking.

Built for a 4-hour hackathon sprint. The frontend is fully offline-safe: it runs on simulated GTFS-lite data with a deterministic AI fallback, so the demo never depends on venue Wi-Fi. The Cloudflare backend (Pages Functions + D1) adds real persistence and an optional LLM proxy.

## Features

- **Journey Planner** — origin/destination search with swap, leave-now / leave-at / arrive-by, ranked route options with ETA, transfers, fare and crowd level, plus an AI pick.
- **Live Map** — Leaflet + OpenStreetMap, route polylines, crowd-coloured stop markers, 6 simulated moving buses, dark vehicle detail card with ETA, speed, delay status and stop progress.
- **Operator Analytics** — KPI cards, punctuality donut, 7-day punctuality bars, AI-generated crowd summary, crowd hotspots and route load.
- **AI Assistant** — grounded question answering over the transit dataset, quick prompts, and one-tap switching between English, हिन्दी and বাংলা. Uses `/api/ai` (Gemini / OpenAI) when a key is configured, otherwise a rule-based engine.
- **Tickets** — instant QR pass generation, class and concession pricing, conductor-mode validation, live-trip share link. Cached in `localStorage`, mirrored to D1 when online.
- **Live departures & timetable** tabs on the planner.

## Stack

React 19 · Vite · Tailwind CSS v4 · Leaflet / react-leaflet · Recharts · lucide-react · qrcode.react
Cloudflare Pages · Pages Functions · D1 (SQLite) · optional KV/R2 per the deployment blueprint.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production bundle in dist/
npm run preview    # preview the built app
```

No API keys are required for the demo.

## Cloudflare deployment

```bash
npx wrangler d1 create transit-db
# copy the database_id into wrangler.toml
npx wrangler d1 execute transit-db --remote --file=./schema.sql
npm run build
npx wrangler pages deploy dist
```

Bindings in `wrangler.toml`:

- `DB` → D1 database `transit-db`

### API routes

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/book` | Create a QR ticket in D1 |
| GET | `/api/tickets` | List the latest 20 tickets |
| PATCH | `/api/tickets/:id` | Conductor validation → status `USED` |
| POST | `/api/ai` | Optional LLM proxy (Gemini or OpenAI) |

### Optional AI keys

```bash
npx wrangler pages secret put GEMINI_API_KEY
# or
npx wrangler pages secret put OPENAI_API_KEY
# optional model override
npx wrangler pages secret put AI_MODEL
```

Without a key, `/api/ai` returns 501 and the app silently uses its local engine.

## Project layout

```
src/
  data/transitData.js    simulated GTFS-lite dataset (stops, routes, fleet, reports)
  lib/planner.js         routing, crowding, fares, live simulation helpers
  lib/assistant.js       multilingual grounded assistant + offline fallback
  lib/api.js             ticket persistence (D1 mirror + localStorage) and AI proxy client
  components/            Sidebar, JourneyPlanner, LiveMap, Analytics, AIAssistant, Tickets, ui
functions/api/           Cloudflare Pages Functions (book, tickets, validate, ai)
schema.sql               D1 schema
wrangler.toml            Pages + D1 bindings
```

## 2-minute demo script

1. **Hook** — open the Journey Planner: fragmented info, delays, transfers, crowding, language barriers.
2. **Plan** — Howrah → Gariahat, show 3 ranked options and the AI pick with fewer transfers.
3. **Live Map** — tap a moving bus, show the dark status card, then Analytics KPIs and the AI crowd summary.
4. **AI wow** — ask “Fastest route with fewer transfers”, then tap বাংলা to instantly re-render the steps.
5. **Tickets** — book a QR pass with a student concession, then validate it in conductor mode.

All data is simulated for demonstration purposes.
