-- 001_initial_schema.sql
-- Complete PostgreSQL schema & Row Level Security (RLS) policies
-- for Divya Dharshini V. Personal Portfolio & Admin Dashboard

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Automatic updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Explicit administrator allowlist table
-- Only database administrators (via Supabase SQL Editor) can insert/modify rows here.
-- Public visitors and regular authenticated users can NEVER promote themselves.
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Users can only read their own admin record to verify authorization on login/refresh
DROP POLICY IF EXISTS "Users can view own admin record" ON public.admin_users;
CREATE POLICY "Users can view own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR (
      user_id IS NULL
      AND lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );

-- Security-definer helper used across table and storage RLS policies
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users a
    WHERE a.user_id = auth.uid()
       OR (
         a.user_id IS NULL
         AND lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
       )
  );
$$;

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  headline text NOT NULL,
  availability_text text NOT NULL DEFAULT 'Open to entry-level opportunities',
  intro text NOT NULL,
  profile_image_url text,
  profile_image_path text,
  email text NOT NULL,
  linkedin_url text,
  github_url text,
  location text,
  resume_url text,
  resume_path text,
  resume_filename text,
  stat_1_value text,
  stat_1_label text,
  stat_2_value text,
  stat_2_label text,
  stat_3_value text,
  stat_3_label text,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published profile" ON public.profiles;
CREATE POLICY "Public can read published profile"
  ON public.profiles FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin can insert profile" ON public.profiles;
CREATE POLICY "Admin can insert profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update profile" ON public.profiles;
CREATE POLICY "Admin can update profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete profile" ON public.profiles;
CREATE POLICY "Admin can delete profile"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 2. ABOUT
CREATE TABLE IF NOT EXISTS public.about (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  bio_primary text NOT NULL,
  bio_secondary text,
  profile_image_url text,
  profile_image_path text,
  education_summary text,
  career_interests text,
  core_stack text,
  location_note text,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_about_updated_at ON public.about;
CREATE TRIGGER trg_about_updated_at
  BEFORE UPDATE ON public.about
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.about ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published about" ON public.about;
CREATE POLICY "Public can read published about"
  ON public.about FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin can insert about" ON public.about;
CREATE POLICY "Admin can insert about"
  ON public.about FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update about" ON public.about;
CREATE POLICY "Admin can update about"
  ON public.about FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete about" ON public.about;
CREATE POLICY "Admin can delete about"
  ON public.about FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 3. SKILLS
CREATE TABLE IF NOT EXISTS public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_skills_order ON public.skills(display_order, created_at);

DROP TRIGGER IF EXISTS trg_skills_updated_at ON public.skills;
CREATE TRIGGER trg_skills_updated_at
  BEFORE UPDATE ON public.skills
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published skills" ON public.skills;
CREATE POLICY "Public can read published skills"
  ON public.skills FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin can insert skills" ON public.skills;
CREATE POLICY "Admin can insert skills"
  ON public.skills FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update skills" ON public.skills;
CREATE POLICY "Admin can update skills"
  ON public.skills FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete skills" ON public.skills;
CREATE POLICY "Admin can delete skills"
  ON public.skills FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4. PROJECTS
CREATE TABLE IF NOT EXISTS public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL DEFAULT 'ml',
  category_label text NOT NULL DEFAULT 'Machine Learning',
  description text,
  metric_badge text,
  highlights text[] NOT NULL DEFAULT '{}',
  technologies text[] NOT NULL DEFAULT '{}',
  image_url text,
  image_path text,
  github_url text,
  demo_url text,
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_order ON public.projects(display_order, created_at);

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published projects" ON public.projects;
CREATE POLICY "Public can read published projects"
  ON public.projects FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin can insert projects" ON public.projects;
CREATE POLICY "Admin can insert projects"
  ON public.projects FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update projects" ON public.projects;
CREATE POLICY "Admin can update projects"
  ON public.projects FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete projects" ON public.projects;
CREATE POLICY "Admin can delete projects"
  ON public.projects FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 5. EDUCATION
CREATE TABLE IF NOT EXISTS public.education (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  level text NOT NULL,
  degree text NOT NULL,
  institution text NOT NULL,
  period text NOT NULL,
  score text,
  highlights text,
  is_brief boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_education_order ON public.education(display_order, created_at);

DROP TRIGGER IF EXISTS trg_education_updated_at ON public.education;
CREATE TRIGGER trg_education_updated_at
  BEFORE UPDATE ON public.education
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published education" ON public.education;
CREATE POLICY "Public can read published education"
  ON public.education FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin can insert education" ON public.education;
CREATE POLICY "Admin can insert education"
  ON public.education FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update education" ON public.education;
CREATE POLICY "Admin can update education"
  ON public.education FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete education" ON public.education;
CREATE POLICY "Admin can delete education"
  ON public.education FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 6. CERTIFICATIONS
CREATE TABLE IF NOT EXISTS public.certifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  issuer text NOT NULL,
  year text,
  description text,
  certificate_url text,
  certificate_path text,
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_certifications_order ON public.certifications(display_order, created_at);

DROP TRIGGER IF EXISTS trg_certifications_updated_at ON public.certifications;
CREATE TRIGGER trg_certifications_updated_at
  BEFORE UPDATE ON public.certifications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published certifications" ON public.certifications;
CREATE POLICY "Public can read published certifications"
  ON public.certifications FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin can insert certifications" ON public.certifications;
CREATE POLICY "Admin can insert certifications"
  ON public.certifications FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update certifications" ON public.certifications;
CREATE POLICY "Admin can update certifications"
  ON public.certifications FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete certifications" ON public.certifications;
CREATE POLICY "Admin can delete certifications"
  ON public.certifications FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 7. ACHIEVEMENTS
CREATE TABLE IF NOT EXISTS public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_value text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_achievements_order ON public.achievements(display_order, created_at);

DROP TRIGGER IF EXISTS trg_achievements_updated_at ON public.achievements;
CREATE TRIGGER trg_achievements_updated_at
  BEFORE UPDATE ON public.achievements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published achievements" ON public.achievements;
CREATE POLICY "Public can read published achievements"
  ON public.achievements FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin can insert achievements" ON public.achievements;
CREATE POLICY "Admin can insert achievements"
  ON public.achievements FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update achievements" ON public.achievements;
CREATE POLICY "Admin can update achievements"
  ON public.achievements FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete achievements" ON public.achievements;
CREATE POLICY "Admin can delete achievements"
  ON public.achievements FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 8. CONTACT SETTINGS
CREATE TABLE IF NOT EXISTS public.contact_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  intro_text text NOT NULL,
  email text NOT NULL,
  linkedin_url text,
  github_url text,
  location text,
  availability_note text,
  form_enabled boolean NOT NULL DEFAULT true,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_contact_settings_updated_at ON public.contact_settings;
CREATE TRIGGER trg_contact_settings_updated_at
  BEFORE UPDATE ON public.contact_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.contact_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read published contact_settings" ON public.contact_settings;
CREATE POLICY "Public can read published contact_settings"
  ON public.contact_settings FOR SELECT
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin can insert contact_settings" ON public.contact_settings;
CREATE POLICY "Admin can insert contact_settings"
  ON public.contact_settings FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can update contact_settings" ON public.contact_settings;
CREATE POLICY "Admin can update contact_settings"
  ON public.contact_settings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete contact_settings" ON public.contact_settings;
CREATE POLICY "Admin can delete contact_settings"
  ON public.contact_settings FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 9. CONTACT MESSAGES (Submitted from the public Contact Form)
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name text NOT NULL,
  sender_email text NOT NULL,
  message text NOT NULL,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can submit contact messages" ON public.contact_messages;
CREATE POLICY "Public can submit contact messages"
  ON public.contact_messages FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(sender_name)) BETWEEN 2 AND 120
    AND char_length(trim(sender_email)) BETWEEN 5 AND 254
    AND position('@' in sender_email) > 1
    AND char_length(trim(message)) BETWEEN 5 AND 4000
  );

DROP POLICY IF EXISTS "Admin can read contact messages" ON public.contact_messages;
CREATE POLICY "Admin can read contact messages"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin can update contact messages" ON public.contact_messages;
CREATE POLICY "Admin can update contact messages"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin can delete contact messages" ON public.contact_messages;
CREATE POLICY "Admin can delete contact messages"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING (public.is_admin());
