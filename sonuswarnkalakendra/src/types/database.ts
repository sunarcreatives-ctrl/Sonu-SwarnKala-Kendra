export type ProductAvailability =
  | 'in_stock'
  | 'made_to_order'
  | 'limited_stock'
  | 'out_of_stock';

export type AdminRole = 'super_admin' | 'admin';

export interface AdminUserRecord {
  id: string;
  user_id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  storage_path: string | null;
  display_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface MetalRecord {
  id: string;
  name: string;
  slug: string;
  default_purity: string | null;
  description: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MetalRateRecord {
  id: string;
  metal_id: string | null;
  label: string;
  purity: string | null;
  price: number;
  weight_label: string;
  icon_url: string | null;
  icon_storage_path: string | null;
  display_order: number;
  is_enabled: boolean;
  rate_updated_at: string;
  created_at: string;
  updated_at: string;
}

export interface ProductImageRecord {
  id: string;
  product_id: string;
  image_url: string;
  storage_path: string | null;
  alt_text: string | null;
  is_primary: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductRecord {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  description: string | null;
  category_id: string | null;
  metal_id: string | null;
  metal_type: string;
  collection_type: 'ladies' | 'gents' | 'unisex';
  purity: string | null;
  weight_grams: number | null;
  weight_display: string | null;
  selling_price: number | null;
  original_price: number | null;
  availability: ProductAvailability;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  // Joined relations
  category?: CategoryRecord | null;
  metal?: MetalRecord | null;
  product_images?: ProductImageRecord[];
}

export interface StoreSettingsRecord {
  id: string;
  singleton_key: boolean;
  store_name: string;
  tagline: string;
  since_text: string;
  phone_number: string;
  whatsapp_number: string;
  email: string;
  address_line: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  google_maps_url: string;
  google_maps_embed_url: string | null;
  opening_hours: string;
  logo_url: string | null;
  logo_storage_path: string | null;
  favicon_url: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  twitter_url: string | null;
  whatsapp_channel_url: string | null;
  currency_symbol: string;
  production_site_url: string | null;
  footer_copyright: string;
  created_at: string;
  updated_at: string;
}

export interface WebsiteThemeRecord {
  id: string;
  singleton_key: boolean;
  primary_color: string;
  primary_dark_color: string;
  gold_color: string;
  gold_light_color: string;
  cream_bg_color: string;
  surface_color: string;
  text_dark_color: string;
  glass_opacity: number;
  created_at: string;
  updated_at: string;
}

export interface WhyChoosePillar {
  icon: string;
  title: string;
  subtitle: string;
}

export interface HomepageSectionMetadata {
  eyebrow?: string;
  badge?: string;
  highlights?: string[];
  pillars?: WhyChoosePillar[];
  landmark?: string;
  [key: string]: unknown;
}

export interface HomepageSectionRecord {
  id: string;
  section_key: string;
  title: string;
  subtitle: string | null;
  body: string | null;
  cta_primary_label: string | null;
  cta_primary_url: string | null;
  cta_secondary_label: string | null;
  cta_secondary_url: string | null;
  image_url: string | null;
  image_storage_path: string | null;
  metadata: HomepageSectionMetadata;
  is_visible: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  metalType: string;
  purity: string | null;
  weightDisplay: string | null;
  sellingPrice: number | null;
  originalPrice: number | null;
  quantity: number;
}
