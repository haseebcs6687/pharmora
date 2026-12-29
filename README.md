# Pharmora — Pakistan's Real-Time Pharmacy Network

[![Live Demo](https://img.shields.io/badge/demo-live-blue.svg)](https://pharmora.example.com)

Pharmora is a modern, real-time medicine search and inventory management system designed specifically for the Pakistani pharmaceutical ecosystem. It bridges the gap between patients and pharmacies by enabling real-time stock lookups, intelligent AI search queries, online reservations, and dashboard analytics for pharmacists.

## Features

### 🔍 Real-Time Medicine Search
- **AI Query Normalization**: Leverages Google Gemini 1.5 Flash to automatically translate Urdu symptoms (like *"sir dard"* or *"bukhar"*), catch common typos, and map local brand names (like *Brufen*, *Panadol*, *Disprin*) to their official English generic compound names.
- **AI Corrected Notice**: Informative notice pill displays how the AI corrected the user query to ensure trust and transparency.
- **City & Quantity Filters**: Focus searches within major Pakistani cities (Karachi, Lahore, Islamabad, Rawalpindi) and filter for specific quantity requirements.
- **Map View Integration**: View partner pharmacy locations on an interactive leaflet map.

### 💼 Pharmacist Dashboard
- **Stock Management**: Real-time inventory creation, deletion, and editing synced directly to a PostgreSQL database.
- **Smart Reorder Suggestion**: On-click AI audit of inventory; Gemini AI evaluates low-stock levels and generates prioritized replenishment advice in 2-3 concise sentences.
- **Analytics & Sales Tracking**: Visualize weekly sales value and top-selling medicines using charts (Recharts).
- **Reservation Processing**: Real-time listing and processing of active customer reservations.

### 🔒 Secure Auth & Role Protection
- Postgres row level security decides who can read and change data. See [Who can do what](#who-can-do-what).
- Every new account is a patient. An administrator links pharmacy staff to their pharmacy.
- The Gemini key stays on the server. The browser calls the functions in `api/`.

---

## Tech Stack

- **Frontend Core**: React 19, React Router DOM 7, Vite
- **Styling**: Modern CSS Design System (Inter font, pure white theme, elevated shadows, hover lifting animations)
- **Database / Backend**: Supabase (PostgreSQL, Realtime, REST API)
- **Artificial Intelligence**: Google Gemini 1.5 Flash API
- **Charts / Visuals**: Recharts
- **Mapping**: Leaflet / React-Leaflet
- **Icons**: Lucide React

---

## Local Setup

### 1. Clone & Install Dependencies
```bash
# Clone the repository
cd pharmora

# Install required node modules
npm install
```

### 2. Set Up Environment Variables
```bash
cp .env.example .env
```
| Variable | Used by | Notes |
|---|---|---|
| `VITE_SUPABASE_URL` | browser, server | Project API URL |
| `VITE_SUPABASE_ANON_KEY` | browser, server | Publishable key. Public by design; row level security protects the data |
| `GEMINI_API_KEY` | server functions in `api/` only | Never add a `VITE_` prefix: that would publish the key in the browser bundle |

On Vercel, set the same three variables in the project settings.

### 3. Run Locally
```bash
npm run dev    # app and the functions in api/
npm test       # database rules, server functions and pages
```

---

## Database Setup

Pharmora relies on a Supabase PostgreSQL backend. Execute the following steps to initialize your tables:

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
