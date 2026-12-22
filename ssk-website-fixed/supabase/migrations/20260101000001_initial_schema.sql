-- ============================================================================
-- Sonu Swarn Kala Kendra - Initial Database Schema
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Private schema for security helpers (never exposed via PostgREST Data API)
CREATE SCHEMA IF NOT EXISTS private;

-- Trigger function to automatically maintain updated_at timestamps
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. admin_users
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text NOT NULL DEFAULT 'Store Owner',
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_users_user_id_active_idx
  ON public.admin_users (user_id, is_active);

CREATE TRIGGER set_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Helper function to check whether the current authenticated user is an active admin
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT (SELECT auth.uid()) IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.admin_users au
      WHERE au.user_id = (SELECT auth.uid())
        AND au.is_active = true
    );
$$;

-- ----------------------------------------------------------------------------
-- 2. categories
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  image_url text,
  storage_path text,
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS categories_visible_order_idx
  ON public.categories (is_visible, display_order);

CREATE TRIGGER set_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 3. metals
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.metals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  default_purity text,
  description text,
  display_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS metals_active_order_idx
  ON public.metals (is_active, display_order);

CREATE TRIGGER set_metals_updated_at
  BEFORE UPDATE ON public.metals
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 4. metal_rates
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.metal_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metal_id uuid REFERENCES public.metals(id) ON DELETE SET NULL,
  label text NOT NULL,
  purity text,
  price numeric(12,2) NOT NULL CHECK (price >= 0),
  weight_label text NOT NULL DEFAULT '10 Gram',
  icon_url text,
  icon_storage_path text,
  display_order integer NOT NULL DEFAULT 0,
  is_enabled boolean NOT NULL DEFAULT true,
  rate_updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS metal_rates_metal_id_idx
  ON public.metal_rates (metal_id);

CREATE INDEX IF NOT EXISTS metal_rates_enabled_order_idx
  ON public.metal_rates (is_enabled, display_order);

CREATE TRIGGER set_metal_rates_updated_at
  BEFORE UPDATE ON public.metal_rates
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 5. products
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  sku text UNIQUE,
  description text,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  metal_id uuid REFERENCES public.metals(id) ON DELETE SET NULL,
  metal_type text NOT NULL DEFAULT 'Gold',
  purity text,
  weight_grams numeric(10,3) CHECK (weight_grams IS NULL OR weight_grams >= 0),
  weight_display text,
  selling_price numeric(12,2) CHECK (selling_price IS NULL OR selling_price >= 0),
  original_price numeric(12,2) CHECK (original_price IS NULL OR original_price >= 0),
  availability text NOT NULL DEFAULT 'in_stock'
    CHECK (availability IN ('in_stock', 'made_to_order', 'limited_stock', 'out_of_stock')),
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS products_category_id_idx
  ON public.products (category_id);

CREATE INDEX IF NOT EXISTS products_metal_id_idx
  ON public.products (metal_id);

CREATE INDEX IF NOT EXISTS products_published_featured_order_idx
  ON public.products (is_published, is_featured, display_order);

CREATE TRIGGER set_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 6. product_images
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  storage_path text,
  alt_text text,
  is_primary boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS product_images_product_order_idx
  ON public.product_images (product_id, display_order);

CREATE TRIGGER set_product_images_updated_at
  BEFORE UPDATE ON public.product_images
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 7. store_settings (singleton)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton_key boolean NOT NULL UNIQUE DEFAULT true CHECK (singleton_key = true),
  store_name text NOT NULL DEFAULT 'Sonu Swarn Kala Kendra',
  tagline text NOT NULL DEFAULT 'Tradition • Elegance • Trust',
  since_text text NOT NULL DEFAULT 'A Symbol of Trust Since 1990',
  phone_number text NOT NULL DEFAULT '+91 98765 43210',
  whatsapp_number text NOT NULL DEFAULT '919876543210',
  email text NOT NULL DEFAULT 'contact@sonuswarnkalakendra.com',
  address_line text NOT NULL DEFAULT 'Okdenganj Chauraha, Town Hall Road',
  city text NOT NULL DEFAULT 'Ballia',
  state text NOT NULL DEFAULT 'Uttar Pradesh',
  pincode text NOT NULL DEFAULT '277001',
  country text NOT NULL DEFAULT 'India',
  google_maps_url text NOT NULL DEFAULT 'https://maps.google.com/?q=Okdenganj+Chauraha+Town+Hall+Road+Ballia+Uttar+Pradesh+India',
  google_maps_embed_url text,
  opening_hours text NOT NULL DEFAULT 'Mon – Sun: 10:30 AM – 8:30 PM',
  logo_url text,
  logo_storage_path text,
  favicon_url text,
  facebook_url text,
  instagram_url text,
  youtube_url text,
  twitter_url text,
  whatsapp_channel_url text,
  currency_symbol text NOT NULL DEFAULT '₹',
  production_site_url text,
  footer_copyright text NOT NULL DEFAULT '© 2026 Sonu Swarn Kala Kendra. All Rights Reserved.',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER set_store_settings_updated_at
  BEFORE UPDATE ON public.store_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 8. website_theme (singleton)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.website_theme (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton_key boolean NOT NULL UNIQUE DEFAULT true CHECK (singleton_key = true),
  primary_color text NOT NULL DEFAULT '#7A1622',
  primary_dark_color text NOT NULL DEFAULT '#520B13',
  gold_color text NOT NULL DEFAULT '#D4AF37',
  gold_light_color text NOT NULL DEFAULT '#F4E2B0',
  cream_bg_color text NOT NULL DEFAULT '#FBF6EC',
  surface_color text NOT NULL DEFAULT '#FFFFFF',
  text_dark_color text NOT NULL DEFAULT '#2C1810',
  glass_opacity numeric(3,2) NOT NULL DEFAULT 0.72 CHECK (glass_opacity >= 0.10 AND glass_opacity <= 1.00),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER set_website_theme_updated_at
  BEFORE UPDATE ON public.website_theme
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ----------------------------------------------------------------------------
-- 9. homepage_sections
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.homepage_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text,
  body text,
  cta_primary_label text,
  cta_primary_url text,
  cta_secondary_label text,
  cta_secondary_url text,
  image_url text,
  image_storage_path text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_visible boolean NOT NULL DEFAULT true,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS homepage_sections_visible_order_idx
  ON public.homepage_sections (is_visible, display_order);

CREATE TRIGGER set_homepage_sections_updated_at
  BEFORE UPDATE ON public.homepage_sections
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();
