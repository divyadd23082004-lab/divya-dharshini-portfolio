-- 004_portfolio_enquiries.sql
-- Professional Opportunity & Contact Enquiry Management table and strict RLS policies

CREATE TABLE IF NOT EXISTS public.portfolio_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  company_name text,
  opportunity_title text NOT NULL,
  opportunity_type text NOT NULL DEFAULT 'Full-time Job'
    CHECK (opportunity_type IN ('Full-time Job', 'Job', 'Internship', 'Freelance', 'Collaboration', 'Other')),
  message text NOT NULL,
  website_url text,
  status text NOT NULL DEFAULT 'New'
    CHECK (status IN ('New', 'Reviewed', 'Interested', 'Replied', 'Closed')),
  admin_notes text,
  admin_reply text,
  reply_subject text,
  replied_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_enquiries_created_at
  ON public.portfolio_enquiries (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_portfolio_enquiries_status
  ON public.portfolio_enquiries (status);

CREATE INDEX IF NOT EXISTS idx_portfolio_enquiries_type
  ON public.portfolio_enquiries (opportunity_type);

DROP TRIGGER IF EXISTS trg_portfolio_enquiries_updated_at ON public.portfolio_enquiries;
CREATE TRIGGER trg_portfolio_enquiries_updated_at
  BEFORE UPDATE ON public.portfolio_enquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.portfolio_enquiries ENABLE ROW LEVEL SECURITY;

-- Public visitors can ONLY submit valid new enquiries; they cannot read, update, or delete any submissions.
DROP POLICY IF EXISTS "Public can submit valid portfolio enquiries" ON public.portfolio_enquiries;
CREATE POLICY "Public can submit valid portfolio enquiries"
  ON public.portfolio_enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(full_name)) BETWEEN 2 AND 120
    AND char_length(trim(email)) BETWEEN 5 AND 254
    AND position('@' in email) > 1
    AND char_length(trim(opportunity_title)) BETWEEN 2 AND 150
    AND opportunity_type IN ('Full-time Job', 'Job', 'Internship', 'Freelance', 'Collaboration', 'Other')
    AND char_length(trim(message)) BETWEEN 10 AND 5000
    AND status = 'New'
    AND admin_notes IS NULL
    AND admin_reply IS NULL
    AND reply_subject IS NULL
    AND replied_at IS NULL
  );

-- Only explicitly authorized admins can view enquiries
DROP POLICY IF EXISTS "Admin can read portfolio enquiries" ON public.portfolio_enquiries;
CREATE POLICY "Admin can read portfolio enquiries"
  ON public.portfolio_enquiries
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- Only explicitly authorized admins can update enquiries (status, notes, reply metadata)
DROP POLICY IF EXISTS "Admin can update portfolio enquiries" ON public.portfolio_enquiries;
CREATE POLICY "Admin can update portfolio enquiries"
  ON public.portfolio_enquiries
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Only explicitly authorized admins can delete enquiries
DROP POLICY IF EXISTS "Admin can delete portfolio enquiries" ON public.portfolio_enquiries;
CREATE POLICY "Admin can delete portfolio enquiries"
  ON public.portfolio_enquiries
  FOR DELETE
  TO authenticated
  USING (public.is_admin());
