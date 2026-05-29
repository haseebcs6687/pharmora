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
- Role-based account registration and login profiles (**Patient** vs **Pharmacist**).
- Dynamic protected routing blocks unauthorized users from dashboard controls.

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
Create a `.env` file in the root directory based on the `.env.example` file:
```bash
cp .env.example .env
```
Fill in the credentials:
- `VITE_SUPABASE_URL`: Your Supabase Project API URL.
- `VITE_SUPABASE_ANON_KEY`: Your Supabase anonymous API key.
- `VITE_GEMINI_KEY`: Your Google Generative Language (Gemini) API developer key.

### 3. Run Locally
```bash
npm run dev
```

---

## Database Setup

Pharmora relies on a Supabase PostgreSQL backend. Execute the following steps to initialize your tables:

1. **Schema Setup**: Copy the contents of `supabase/schema.sql` and run it in the **SQL Editor** of your Supabase dashboard to create the tables (`pharmacies`, `medicines`, `users`, `stock`, `reservations`).
2. **Database Seeding**: Copy the contents of `supabase/seed.sql` and execute it in your SQL Editor to seed the database with 5 Pakistani pharmacies, 15 essential medicines, and realistic stock items.
3. **Authentication Settings**: Ensure email signup is enabled in your Supabase Auth provider settings.
