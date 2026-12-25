-- ============================================================================
-- Sonu Swarn Kala Kendra - Supabase Storage Bucket & Policies
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'website-media',
  'website-media',
  true,
  5242880, -- 5 MB max per image
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for website media
CREATE POLICY "Public can view website media"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'website-media');

-- Admin-only upload (INSERT)
CREATE POLICY "Admins can upload website media"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'website-media'
    AND (SELECT private.is_admin())
  );

-- Admin-only overwrite/replace (UPDATE - required for upsert alongside SELECT + INSERT)
CREATE POLICY "Admins can update website media"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'website-media'
    AND (SELECT private.is_admin())
  )
  WITH CHECK (
    bucket_id = 'website-media'
    AND (SELECT private.is_admin())
  );

-- Admin-only delete
CREATE POLICY "Admins can delete website media"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'website-media'
    AND (SELECT private.is_admin())
  );
