# FoundU | UET Peshawar

A campus lost-and-found board. Students can post missing belongings, browse reports, and mark an item as found.

## Stack
- React + Vite
- Supabase Postgres (real database reads, inserts, and status updates)

## Run locally
1. Install Node.js (18+).
2. Clone this repository.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Add your Supabase project URL and publishable key to `.env.local`.
6. Run `npm run dev`.

## Supabase setup
Open the Supabase SQL Editor, paste the contents of `supabase/schema.sql`, and run it.
Then start the app.

## Environment variables
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Only use the publishable key in the frontend. Never put a Supabase secret or service-role key in this repository.