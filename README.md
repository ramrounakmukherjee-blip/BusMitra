# BusMitra

AI-powered smart transit & journey planner for Kolkata commuters, with a live fleet map, operator analytics, a multilingual AI assistant and QR ticket booking.

Built for a 4-hour hackathon sprint. The frontend is fully offline-safe: it runs on simulated GTFS-lite data with a deterministic AI fallback, so the demo never depends on venue Wi-Fi. The Cloudflare backend (Pages Functions + D1) adds real persistence and an optional LLM proxy.

## Features

- **Journey Planner** — origin/destination search with swap, leave-now / leave-at / arrive-by, ranked route options with ETA, transfers, fare and crowd level, plus an AI pick.
- **Live Map** — Leaflet + OpenStreetMap, route polylines, crowd-coloured stop markers, 6 simulated moving buses, dark vehicle detail card with ETA, speed, delay status and stop progress.
- **Operator Analytics** — KPI cards, punctuality donut, 7-day punctuality bars, AI-generated crowd summary, crowd hotspots and route load.
- **AI Assistant** — grounded question answering over the transit dataset, quick prompts, and one-tap switching between English, हिन्दी and বাংলা. Uses `/api/ai` (Gemini / OpenAI) when a key is configured, otherwise a rule-based engine.
- **Tickets** — instant QR pass generation, class and concession pricing, conductor-mode validation, live-trip share link. Cached in `localStorage`, mirrored to D1 when online.
- **Accounts** — email/password registration and sign-in plus Google OAuth, with HttpOnly server sessions in Cloudflare D1. The account UI remains available before setup and explains which deployment bindings are missing.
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

No API keys are required for the demo. `npm run dev` serves the frontend only; account endpoints run as Cloudflare Pages Functions. To test the auth API locally, configure the D1 binding in `wrangler.toml`, initialize the local D1 database, then run `npm run build` followed by `npx wrangler pages dev dist`. The sign-in dialog explains when these backend bindings are absent.

## Cloudflare deployment

```bash
npx wrangler d1 create transit-db
# copy the database_id into wrangler.toml
npx wrangler d1 execute transit-db --remote --file=./schema.sql
# For an existing database, apply only the additive authentication migration instead:
# npx wrangler d1 execute transit-db --remote --file=./migrations/0001_auth.sql
npm run build
npx wrangler pages deploy dist
```

Bindings in `wrangler.toml`:

- `DB` → D1 database `transit-db`
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` → Google OAuth web client (optional). Add them with `npx wrangler pages secret put GOOGLE_CLIENT_ID` and `npx wrangler pages secret put GOOGLE_CLIENT_SECRET`. Set the Google authorized redirect URI to `https://YOUR_DOMAIN/api/auth/google/callback` (and your local Pages dev origin when testing). Email/password accounts use D1 and require no provider secret.

### API routes

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/book` | Create a QR ticket in D1 |
| GET | `/api/tickets` | List the latest 20 tickets |
| PATCH | `/api/tickets/:id` | Conductor validation → status `USED` |
| POST | `/api/ai` | Optional LLM proxy (Gemini or OpenAI) |
| POST | `/api/auth/register` | Create an email/password account |
| POST | `/api/auth/login` | Start an email/password session |
| POST | `/api/auth/logout` | Revoke the current session |
| GET | `/api/auth/session` | Read the current account session |
| GET | `/api/auth/google` | Start Google OAuth |
| GET | `/api/auth/google/callback` | Validate Google identity and start a session |

### Optional AI keys

```bash
npx wrangler pages secret put GEMINI_API_KEY
# or
npx wrangler pages secret put OPENAI_API_KEY
# optional model override
npx wrangler pages secret put AI_MODEL
```

Without a key, `/api/ai` returns 501 and the app silently uses its local engine.

Email passwords are PBKDF2-SHA-256 hashed; sessions are random, revocable tokens stored as hashes and sent in HttpOnly, SameSite=Lax cookies (Secure on HTTPS). Google OAuth uses state + PKCE and Google-verified identity claims. Configure the D1 database ID in `wrangler.toml` and apply the auth migration before enabling accounts. Email verification and password-reset delivery are not included yet; configure an email delivery provider before relying on email accounts for a public production launch.

## Project layout

```
src/
  data/transitData.js    simulated GTFS-lite dataset (stops, routes, fleet, reports)
  lib/planner.js         routing, crowding, fares, live simulation helpers
  lib/assistant.js       multilingual grounded assistant + offline fallback
  lib/auth.jsx           session-aware account UI and API client
  lib/api.js             ticket persistence (D1 mirror + localStorage) and AI proxy client
  components/            Sidebar, JourneyPlanner, LiveMap, Analytics, AIAssistant, Tickets, ui
functions/api/           Cloudflare Pages Functions (book, tickets, validate, ai, auth)
migrations/              additive D1 migrations for existing deployments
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
