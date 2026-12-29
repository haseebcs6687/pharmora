# Pharmora

[![CI](https://github.com/haseebcs6687/pharmora/actions/workflows/ci.yml/badge.svg)](https://github.com/haseebcs6687/pharmora/actions/workflows/ci.yml)

A web app to compare medicine stock and prices across pharmacies and send a reservation request, built for Pakistan. Pharmacy staff manage their stock and answer requests.

It is a portfolio project. The pharmacies, prices and stock in it are made up.

**Demo:** <https://pharmora-ten.vercel.app>

![Search results for "sir dard"](docs/search.png)

| Pharmacist overview | Analytics |
|---|---|
| ![Dashboard](docs/dashboard.png) | ![Analytics](docs/analytics.png) |

## What it does

**Patients**
- Search by brand, generic name or common use. Filter by city, area, quantity and opening hours.
- Use Roman Urdu words such as "bukhar" (fever) or "sir dard" (headache).
- Send a reservation request and follow its status.
- Keep a dose list in the browser. The app does not send reminders.

**Pharmacy staff**
- Add, edit and delete stock of their own pharmacy.
- Confirm or reject requests.
- See units sold by category, stock health and a reorder suggestion.

## How it works

```mermaid
flowchart LR
  B[React app] -->|publishable key + user token| S[(Supabase Postgres<br/>row level security)]
  B -->|search text| N[api/normalize]
  B -->|low-stock rows + token| R[api/reorder]
  R -->|is this person staff?| S
  N --> G[Gemini]
  R --> G
```

**Search** runs in three steps, and stops at the first one that finds something:
1. Plain match on name, generic name, category and listed uses.
2. A small Roman Urdu word list.
3. Gemini, to fix spelling or translate. The server accepts only a short plain term from it.

The AI is told to translate a symptom, never to name a medicine for it.

**Demo mode** keeps made-up data in memory and needs no accounts. It is on when `VITE_DEMO_MODE=true` or when no database is set, and a bar on every page says so. With a database set, a failure shows an error, never sample data.

## Run it

Needs Node.js 22 or newer.

```bash
git clone https://github.com/haseebcs6687/pharmora.git
cd pharmora
npm ci
npm run dev
```

This starts demo mode. For a real database, copy `.env.example` to `.env` and fill it in:

| Variable | Used by | Notes |
|---|---|---|
| `VITE_DEMO_MODE` | browser | `true` turns demo mode on even when a database is set |
| `VITE_SUPABASE_URL` | browser, server | Project API URL |
| `VITE_SUPABASE_ANON_KEY` | browser, server | Publishable key. Public by design; row level security protects the data |
| `GEMINI_API_KEY` | server functions in `api/` only | Never add a `VITE_` prefix: that would publish the key in the browser bundle |

On Vercel, set the same variables in the project settings and redeploy.

## Database setup

Run these files in the Supabase **SQL Editor**, in this order:

1. `supabase/schema.sql` creates the tables.
2. `supabase/policies.sql` adds row level security. Do not store any data before this step.
3. `supabase/seed.sql` adds 5 made-up pharmacies, 15 medicines and stock rows.

Email sign-up must be enabled in the Supabase Auth settings.

### Who can do what

| | Read catalogue | Reserve | Read reservations | Change stock |
|---|---|---|---|---|
| Visitor | yes | no | no | no |
| Patient | yes | yes | own only | no |
| Pharmacy staff | yes | yes | own and their pharmacy's | their pharmacy only |

Every new account is a patient. To link a registered person to a pharmacy, run this in the SQL Editor:

```sql
SELECT grant_pharmacy_access('person@example.com', '<pharmacy id>');
```

The database sets the price and status of a reservation, so a changed browser request cannot fake them.

## Tests

```bash
npm run lint
npm test
```

79 tests. CI runs them with lint and a build on every pull request, and checks that the server key is not in the bundle.

| File | Tests | Covers |
|---|---|---|
| `tests/database.test.js` | 25 | The real SQL files on PGlite (Postgres in WebAssembly): who can read and change what |
| `tests/api.test.js` | 22 | Server functions: input limits, access, model fallback, bad model answers |
| `tests/pages.test.jsx` | 16 | Pages, including failed saves and an unreachable database |
| `tests/demo.test.js` | 16 | Demo data and the Roman Urdu word list |

## Limitations

- Not tested against a live Supabase project. The access rules are tested on PGlite with a copy of the Supabase roles.
- Tests use a fake Gemini response. The quality of AI spelling correction has not been measured.
- The AI rate limit is per server instance, not global.
- Confirming a request does not reduce the stock count. Staff change it by hand.
- Pages do not update by themselves. Reload to see new requests.
- Search reads all matching stock rows and filters them in the browser, which suits a small catalogue only.
- "Common use" is a label in the catalogue, not medical advice.

## Built with

React 19, React Router 7, Vite, Recharts, Supabase, Vercel Functions, Google Gemini, Vitest.
