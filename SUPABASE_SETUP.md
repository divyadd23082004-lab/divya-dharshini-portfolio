# Supabase, Email Reply & Render Deployment Guide

This portfolio uses **Supabase** (PostgreSQL, Auth, Row Level Security, Storage, Edge Functions) and deploys as a **Render Static Site**.

## 1. Create / Connect Your Supabase Project

1. Open [supabase.com](https://supabase.com) and select your project.
2. Go to **Project Settings -> API** and copy:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **Publishable / anon public key** (`VITE_SUPABASE_ANON_KEY`)
   - **Never** expose `service_role` or `RESEND_API_KEY` in frontend `.env` files.

## 2. Configure Local Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

## 3. Run SQL Migrations (In Order)

Open **SQL Editor** in your Supabase Dashboard and run these migration files **in order**:

1. `supabase/migrations/001_initial_schema.sql` — Core tables (`admin_users`, `profiles`, `about`, `skills`, `projects`, `education`, `certifications`, `achievements`, `contact_settings`, `contact_messages`), triggers, `public.is_admin()`, and RLS policies.
2. `supabase/migrations/002_seed_verified_data.sql` — Inserts verified resume data.
3. `supabase/migrations/003_storage_buckets.sql` — Creates `profile-images`, `project-images`, `certificates`, and `resumes` storage buckets and RLS policies.
4. `supabase/migrations/004_portfolio_enquiries.sql` — Creates `public.portfolio_enquiries` for Professional Opportunity & Contact enquiries with strict RLS (public insert-only; admin full read/update/delete).
5. `supabase/migrations/005_visitor_analytics.sql` — Creates `public.portfolio_visits` for privacy-friendly visitor analytics with strict RLS (public insert-only; admin read/delete).

## 4. Authorize Your Admin Account

1. In **Authentication -> Providers -> Email**, keep public signups disabled.
2. Create your admin user in **Authentication -> Users**.
3. Register that user in `public.admin_users`:
   ```sql
   INSERT INTO public.admin_users (user_id, email)
   SELECT id, email
   FROM auth.users
   WHERE lower(email) = lower('divyadd23082004@gmail.com')
   ON CONFLICT (email) DO UPDATE SET user_id = EXCLUDED.user_id;
   ```

## 5. Configure Secure Email Replies (Supabase Edge Function + Resend)

The Admin Dashboard's **Reply** button invokes the server-side Supabase Edge Function `supabase/functions/reply-enquiry/index.ts`. The frontend never touches your email API key, and the function verifies your Supabase Auth JWT + `public.admin_users` membership before sending.

1. Create a free account at [resend.com](https://resend.com) and generate an API key.
2. Install/login to the Supabase CLI and link your project:
   ```bash
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   ```
3. Set the required server-side secrets (never in `.env`):
   ```bash
   npx supabase secrets set RESEND_API_KEY=re_xxxxxxxxxxxxx
   npx supabase secrets set RESEND_FROM_EMAIL="Divya Dharshini V. <onboarding@resend.dev>"
   npx supabase secrets set ADMIN_REPLY_TO_EMAIL="divyadd23082004@gmail.com"
   ```
   *(Replace `onboarding@resend.dev` with your verified domain sender in Resend when sending to external recipients in production.)*
4. Deploy the Edge Function:
   ```bash
   npx supabase functions deploy reply-enquiry
   ```

If `RESEND_API_KEY` or `RESEND_FROM_EMAIL` is not set yet, the Edge Function returns an honest HTTP `503` error and the Admin Dashboard displays the exact configuration error without pretending an email was sent.

## 6. Run Locally

```bash
npm install
npm run dev
```

- Public Portfolio: `http://localhost:5173/`
- Admin Dashboard: `http://localhost:5173/admin`

## 7. Render Static Site Deployment

1. Push your updates to the `main` branch on GitHub (`.env` is gitignored).
2. On Render Static Site:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
   - **Environment Variables:** `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
3. `public/_redirects` ensures `/admin` page refreshes resolve cleanly to `index.html`.
