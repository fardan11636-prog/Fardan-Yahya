# DAIRA
**Justice, in view.** A citizen-first case tracking and procedural transparency prototype for Peshawar, Pakistan.

DAIRA lets a citizen look up a case by reference number and view its current status, scheduled hearing and recorded procedural timeline. Authorized administrators can register cases and record status updates.

> Independent hackathon prototype. Not affiliated with, endorsed by, or connected to any court or government department. Demo records are fictional. Information must be verified with the relevant court office.

## Stack
- React + Vite
- Supabase PostgreSQL, Auth, Row Level Security and Realtime
- lucide-react

## Run
1. Install Node.js 18+.
2. `npm install`
3. Copy `.env.example` to `.env.local` and set:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Run `npm run dev`.

## Supabase setup
Run `supabase/schema.sql` in the Supabase SQL Editor.

To enable the admin dashboard:
1. Create a user in Supabase Authentication.
2. In the SQL Editor, insert that user's UUID into `public.profiles` with role `admin`. Example:
   `insert into public.profiles(id,full_name,role) values ('AUTH_USER_UUID','DAIRA Admin','admin');`
3. Sign in through DAIRA's Administrator sign in.

Do not expose secret/service-role keys. The publishable key is intended for browser clients.

## Demo
Citizen demo reference: `DR-PES-2026-0142`. Demo record is shown locally if the Supabase project has no matching record. To make the demo reference queryable from Supabase, insert fictional case, event and hearing records using the SQL editor.

## Security and scope
Public tracking currently exposes case title, category, assigned office, status, hearings and event descriptions by reference number. Do not store names, addresses, allegations, evidence, confidential documents or other sensitive personal information in public demo records. Production deployment requires legal review, identity/authorization design, data minimization, audit controls and court authorization.
