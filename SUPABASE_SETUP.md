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

## 5. Replying to Enquiries (Manual Email Client Workflow)

Automatic third-party email sending (such as Resend) is not required. From **Admin Dashboard -> Professional Enquiries**:

1. Click **Reply** on any enquiry to draft and preview your response.
2. Click **Open in Email App** to launch your default email client pre-filled with the recipient, subject, and message body.
3. Click **Save Reply & Mark Replied** to store `admin_reply`, `reply_subject`, `replied_at`, and update the status to `Replied` in Supabase.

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
