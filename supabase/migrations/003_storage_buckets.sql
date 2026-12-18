-- 003_storage_buckets.sql
-- Storage buckets and strict admin-write / public-read policies
-- Requires public.is_admin() from 001_initial_schema.sql

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'profile-images',
    'profile-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'project-images',
    'project-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'certificates',
    'certificates',
    true,
    10485760,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  ),
  (
    'resumes',
    'resumes',
    true,
    10485760,
    ARRAY['application/pdf']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public visitors can read only intended published portfolio asset buckets
DROP POLICY IF EXISTS "Public can view portfolio storage assets" ON storage.objects;
CREATE POLICY "Public can view portfolio storage assets"
  ON storage.objects FOR SELECT
  USING (
    bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes')
  );

-- Only explicitly authorized admin can upload files
DROP POLICY IF EXISTS "Admin can upload portfolio storage assets" ON storage.objects;
CREATE POLICY "Admin can upload portfolio storage assets"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes')
    AND public.is_admin()
  );

-- Only explicitly authorized admin can replace/update files
DROP POLICY IF EXISTS "Admin can update portfolio storage assets" ON storage.objects;
CREATE POLICY "Admin can update portfolio storage assets"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes')
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes')
    AND public.is_admin()
  );

-- Only explicitly authorized admin can delete files
DROP POLICY IF EXISTS "Admin can delete portfolio storage assets" ON storage.objects;
CREATE POLICY "Admin can delete portfolio storage assets"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes')
    AND public.is_admin()
  );
