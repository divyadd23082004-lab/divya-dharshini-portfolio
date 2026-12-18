# Supabase & Render Deployment Guide

This portfolio uses **Supabase** (PostgreSQL, Auth, Row Level Security, Storage) and deploys cleanly as a **Render Static Site**.

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open **Project Settings -> API** and copy:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **Publishable / anon public key** (`VITE_SUPABASE_ANON_KEY`)
   - **Never** copy or expose the `service_role` secret key in frontend `.env` files.

## 2. Configure Local Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

## 3. Run SQL Migrations (Schema, Verified Seed Data, Storage Buckets)

Open **SQL Editor** in your Supabase Dashboard and run these three files **in order**:

1. `supabase/migrations/001_initial_schema.sql` — Creates all tables (`admin_users`, `profiles`, `about`, `skills`, `projects`, `education`, `certifications`, `achievements`, `contact_settings`, `contact_messages`), triggers, `public.is_admin()`, and RLS policies.
2. `supabase/migrations/002_seed_verified_data.sql` — Inserts verified resume data only (no invented SSLC or placeholder metrics).
3. `supabase/migrations/003_storage_buckets.sql` — Creates `profile-images`, `project-images`, `certificates`, and `resumes` buckets with public-read / admin-only-write storage policies.

## 4. Create Your Single Authorized Admin User

1. In Supabase Dashboard, go to **Authentication -> Providers -> Email** and disable **"Allow new users to sign up"** (or keep public registration disabled) so visitors cannot create accounts.
2. Go to **Authentication -> Users -> Add user -> Create new user** and enter your admin email (e.g. `divyadd23082004@gmail.com`) and a strong password.
3. Authorize that user in `public.admin_users` by running this in **SQL Editor** (replace the email with your exact admin email):
   ```sql
   INSERT INTO public.admin_users (user_id, email)
   SELECT id, email
   FROM auth.users
   WHERE lower(email) = lower('divyadd23082004@gmail.com')
   ON CONFLICT (email) DO UPDATE SET user_id = EXCLUDED.user_id;
   ```
4. Now visit `/admin` in the app and sign in.

## 5. Run Locally

```bash
npm install
npm run dev
```

- Public Portfolio: `http://localhost:5173/`
- Admin Dashboard: `http://localhost:5173/admin`

## 6. Deploy on Render (Static Site) — When Ready

1. Push this repository to GitHub (`.env` is gitignored).
2. In Render, click **New -> Static Site** and connect your GitHub repository.
3. Configure:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
4. Add Environment Variables in Render (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`).
5. `public/_redirects` is already included so `/admin` refreshes route properly to `index.html`.
