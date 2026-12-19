-- 005_visitor_analytics.sql
-- Privacy-friendly visitor analytics table and strict RLS policies

CREATE TABLE IF NOT EXISTS public.portfolio_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id text NOT NULL,
  session_id text NOT NULL,
  page_path text NOT NULL DEFAULT '/',
  referrer text,
  device_type text NOT NULL DEFAULT 'Desktop'
    CHECK (device_type IN ('Desktop', 'Tablet', 'Mobile')),
  browser text,
  screen_width integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_visits_created_at
  ON public.portfolio_visits (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_portfolio_visits_visitor_id
  ON public.portfolio_visits (visitor_id);

CREATE INDEX IF NOT EXISTS idx_portfolio_visits_device_type
  ON public.portfolio_visits (device_type);

ALTER TABLE public.portfolio_visits ENABLE ROW LEVEL SECURITY;

-- Public visitors can only log valid visit events; they cannot read, update, or delete analytics
DROP POLICY IF EXISTS "Public can log portfolio visits" ON public.portfolio_visits;
CREATE POLICY "Public can log portfolio visits"
  ON public.portfolio_visits
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(visitor_id)) BETWEEN 8 AND 100
    AND char_length(trim(session_id)) BETWEEN 8 AND 100
    AND char_length(trim(page_path)) BETWEEN 1 AND 255
    AND device_type IN ('Desktop', 'Tablet', 'Mobile')
  );

-- Only explicitly authorized admins can view visitor analytics
DROP POLICY IF EXISTS "Admin can read portfolio visits" ON public.portfolio_visits;
CREATE POLICY "Admin can read portfolio visits"
  ON public.portfolio_visits
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Only explicitly authorized admins can delete visitor analytics records
DROP POLICY IF EXISTS "Admin can delete portfolio visits" ON public.portfolio_visits;
CREATE POLICY "Admin can delete portfolio visits"
  ON public.portfolio_visits
  FOR DELETE
  TO authenticated
  USING (public.is_admin());
