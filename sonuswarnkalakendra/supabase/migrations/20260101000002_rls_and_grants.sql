-- ============================================================================
-- Sonu Swarn Kala Kendra - Row Level Security & Least-Privilege Grants
-- ============================================================================

-- Restrict private schema access strictly to authenticated users for RLS checks
REVOKE ALL ON SCHEMA private FROM PUBLIC;
REVOKE ALL ON SCHEMA private FROM anon;
GRANT USAGE ON SCHEMA private TO authenticated;

REVOKE EXECUTE ON FUNCTION private.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated;

-- Explicit Data API table privileges (defense in depth alongside RLS)
REVOKE ALL ON TABLE public.admin_users FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.admin_users TO authenticated;

REVOKE ALL ON TABLE
  public.categories,
  public.metals,
  public.metal_rates,
  public.products,
  public.product_images,
  public.store_settings,
  public.website_theme,
  public.homepage_sections
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE
  public.categories,
  public.metals,
  public.metal_rates,
  public.products,
  public.product_images,
  public.store_settings,
  public.website_theme,
  public.homepage_sections
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON TABLE
  public.categories,
  public.metals,
  public.metal_rates,
  public.products,
  public.product_images,
  public.store_settings,
  public.website_theme,
  public.homepage_sections
TO authenticated;

-- Enable RLS on every exposed table
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metal_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_theme ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.homepage_sections ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- admin_users: users can only read their own active admin row; no client writes
-- ----------------------------------------------------------------------------
CREATE POLICY "Admins can view own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()) AND is_active = true);

-- ----------------------------------------------------------------------------
-- categories
-- ----------------------------------------------------------------------------
CREATE POLICY "Public can view visible categories"
  ON public.categories
  FOR SELECT
  TO anon, authenticated
  USING (is_visible = true);

CREATE POLICY "Admins can view all categories"
  ON public.categories
  FOR SELECT
  TO authenticated
  USING ((SELECT private.is_admin()));

CREATE POLICY "Admins can insert categories"
  ON public.categories
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can update categories"
  ON public.categories
  FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can delete categories"
  ON public.categories
  FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- metals
-- ----------------------------------------------------------------------------
CREATE POLICY "Public can view active metals"
  ON public.metals
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins can view all metals"
  ON public.metals
  FOR SELECT
  TO authenticated
  USING ((SELECT private.is_admin()));

CREATE POLICY "Admins can insert metals"
  ON public.metals
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can update metals"
  ON public.metals
  FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can delete metals"
  ON public.metals
  FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- metal_rates
-- ----------------------------------------------------------------------------
CREATE POLICY "Public can view enabled metal rates"
  ON public.metal_rates
  FOR SELECT
  TO anon, authenticated
  USING (is_enabled = true);

CREATE POLICY "Admins can view all metal rates"
  ON public.metal_rates
  FOR SELECT
  TO authenticated
  USING ((SELECT private.is_admin()));

CREATE POLICY "Admins can insert metal rates"
  ON public.metal_rates
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can update metal rates"
  ON public.metal_rates
  FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can delete metal rates"
  ON public.metal_rates
  FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- products
-- ----------------------------------------------------------------------------
CREATE POLICY "Public can view published products"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE POLICY "Admins can view all products"
  ON public.products
  FOR SELECT
  TO authenticated
  USING ((SELECT private.is_admin()));

CREATE POLICY "Admins can insert products"
  ON public.products
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can update products"
  ON public.products
  FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can delete products"
  ON public.products
  FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- product_images
-- ----------------------------------------------------------------------------
CREATE POLICY "Public can view images of published products"
  ON public.product_images
  FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.products p
      WHERE p.id = product_images.product_id
        AND p.is_published = true
    )
  );

CREATE POLICY "Admins can view all product images"
  ON public.product_images
  FOR SELECT
  TO authenticated
  USING ((SELECT private.is_admin()));

CREATE POLICY "Admins can insert product images"
  ON public.product_images
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can update product images"
  ON public.product_images
  FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can delete product images"
  ON public.product_images
  FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- store_settings
-- ----------------------------------------------------------------------------
CREATE POLICY "Public can view store settings"
  ON public.store_settings
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can insert store settings"
  ON public.store_settings
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can update store settings"
  ON public.store_settings
  FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can delete store settings"
  ON public.store_settings
  FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- website_theme
-- ----------------------------------------------------------------------------
CREATE POLICY "Public can view website theme"
  ON public.website_theme
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can insert website theme"
  ON public.website_theme
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can update website theme"
  ON public.website_theme
  FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can delete website theme"
  ON public.website_theme
  FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));

-- ----------------------------------------------------------------------------
-- homepage_sections
-- ----------------------------------------------------------------------------
CREATE POLICY "Public can view visible homepage sections"
  ON public.homepage_sections
  FOR SELECT
  TO anon, authenticated
  USING (is_visible = true);

CREATE POLICY "Admins can view all homepage sections"
  ON public.homepage_sections
  FOR SELECT
  TO authenticated
  USING ((SELECT private.is_admin()));

CREATE POLICY "Admins can insert homepage sections"
  ON public.homepage_sections
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can update homepage sections"
  ON public.homepage_sections
  FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

CREATE POLICY "Admins can delete homepage sections"
  ON public.homepage_sections
  FOR DELETE
  TO authenticated
  USING ((SELECT private.is_admin()));
