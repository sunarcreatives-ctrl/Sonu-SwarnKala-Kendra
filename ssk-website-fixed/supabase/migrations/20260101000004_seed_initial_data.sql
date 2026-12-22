-- ============================================================================
-- Sonu Swarn Kala Kendra - Initial Seed Data
-- ============================================================================

-- 1. Store Settings (singleton)
INSERT INTO public.store_settings (
  singleton_key,
  store_name,
  tagline,
  since_text,
  phone_number,
  whatsapp_number,
  email,
  address_line,
  city,
  state,
  pincode,
  country,
  google_maps_url,
  opening_hours,
  currency_symbol,
  footer_copyright
)
VALUES (
  true,
  'Sonu Swarn Kala Kendra',
  'Tradition • Elegance • Trust',
  'A Symbol of Trust Since 1990',
  '+91 98765 43210',
  '919876543210',
  'contact@sonuswarnkalakendra.com',
  'Okdenganj Chauraha, Town Hall Road',
  'Ballia',
  'Uttar Pradesh',
  '277001',
  'India',
  'https://maps.google.com/?q=Okdenganj+Chauraha+Town+Hall+Road+Ballia+Uttar+Pradesh+India',
  'Mon – Sun: 10:30 AM – 8:30 PM',
  '₹',
  '© 2026 Sonu Swarn Kala Kendra. All Rights Reserved.'
)
ON CONFLICT (singleton_key) DO NOTHING;

-- 2. Website Theme (singleton)
INSERT INTO public.website_theme (
  singleton_key,
  primary_color,
  primary_dark_color,
  gold_color,
  gold_light_color,
  cream_bg_color,
  surface_color,
  text_dark_color,
  glass_opacity
)
VALUES (
  true,
  '#7A1622',
  '#520B13',
  '#D4AF37',
  '#F4E2B0',
  '#FBF6EC',
  '#FFFFFF',
  '#2C1810',
  0.74
)
ON CONFLICT (singleton_key) DO NOTHING;

-- 3. Homepage Sections
INSERT INTO public.homepage_sections (
  section_key,
  title,
  subtitle,
  body,
  cta_primary_label,
  cta_primary_url,
  cta_secondary_label,
  cta_secondary_url,
  image_url,
  metadata,
  is_visible,
  display_order
)
VALUES
(
  'hero',
  'Elegance That Lasts Forever',
  'Discover Exquisite Jewellery Crafted With Love & Tradition',
  'BIS Hallmarked Gold, Certified Diamond & Pure Silver Jewellery crafted for weddings, festivals, and cherished everyday moments in Ballia.',
  'Explore Collection',
  '/products',
  'Contact Us',
  '#contact',
  '/images/hero-bridal.jpg',
  '{"eyebrow": "Sonu Swarn Kala Kendra • Ballia", "badge": "BIS 916 Hallmarked Purity"}'::jsonb,
  true,
  1
),
(
  'about',
  'A Heritage of Purity & Fine Craftsmanship',
  'About Sonu Swarn Kala Kendra',
  'Located in the heart of Ballia at Okdenganj Chauraha, Town Hall Road, Sonu Swarn Kala Kendra has been a trusted destination for generations of families seeking BIS Hallmarked 22K gold, bridal ornaments, antique polki sets, and pure silver silverware. Every piece reflects timeless Indian artistry, transparent pricing, and heartfelt service.',
  'Visit Our Showroom',
  '#location',
  'Browse Jewellery',
  '/products',
  '/images/cat-gold-necklace.jpg',
  '{"highlights": ["100% BIS 916 Hallmarked Gold", "Transparent Weight & Making Charges", "Custom Bridal & Trousseau Craftsmanship", "Trusted by Families Across Ballia"]}'::jsonb,
  true,
  2
),
(
  'why_choose_us',
  'Why Families Trust Us',
  'Promise of Purity',
  'Every ornament leaves our showroom with certified purity, transparent valuation, and lifetime care.',
  NULL,
  NULL,
  NULL,
  NULL,
  NULL,
  '{
    "pillars": [
      {"icon": "shield", "title": "Trusted Jewellery Store", "subtitle": "Shop With Confidence"},
      {"icon": "gem", "title": "Premium Quality", "subtitle": "Pure Gold & Silver"},
      {"icon": "hammer", "title": "Beautiful Craftsmanship", "subtitle": "Timeless Designs"},
      {"icon": "heart", "title": "Customer Satisfaction", "subtitle": "Our Priority"}
    ]
  }'::jsonb,
  true,
  3
),
(
  'location',
  'Visit Our Showroom in Ballia',
  'Store Location & Contact',
  'Experience our complete bridal and daily-wear jewellery collection in person at Okdenganj Chauraha, Town Hall Road, Ballia, Uttar Pradesh.',
  'Get Directions',
  NULL,
  'Call Showroom',
  NULL,
  NULL,
  '{"landmark": "Okdenganj Chauraha, Town Hall Road, Ballia, UP"}'::jsonb,
  true,
  4
)
ON CONFLICT (section_key) DO NOTHING;

-- 4. Metals
INSERT INTO public.metals (name, slug, default_purity, description, display_order, is_active)
VALUES
  ('Gold', 'gold', '22K (916)', 'BIS Hallmarked 18K, 22K & 24K Gold', 1, true),
  ('Silver', 'silver', '999 / 925', 'Pure Silver Jewellery, Coins & Pooja Articles', 2, true),
  ('Diamond', 'diamond', 'VVS-EF / 18K', 'Certified Natural Diamond Jewellery', 3, true),
  ('Platinum', 'platinum', 'PT 950', 'Fine Platinum Bands & Rings', 4, true)
ON CONFLICT (slug) DO NOTHING;

-- 5. Metal Rates (Manually maintained by store owner)
INSERT INTO public.metal_rates (metal_id, label, purity, price, weight_label, icon_url, display_order, is_enabled, rate_updated_at)
SELECT m.id, v.label, v.purity, v.price, v.weight_label, v.icon_url, v.display_order, true, now()
FROM (
  VALUES
    ('gold', '18K Gold', '750 Hallmark', 71500.00::numeric(12,2), '10 Gram', '/images/rate-gold-bars.svg', 1),
    ('gold', '22K Gold', '916 Hallmark', 87150.00::numeric(12,2), '10 Gram', '/images/rate-gold-bars.svg', 2),
    ('gold', '24K Gold', '999 Pure', 95800.00::numeric(12,2), '10 Gram', '/images/rate-gold-coins.svg', 3),
    ('silver', 'Silver', '999 Fine', 1250.00::numeric(12,2), '10 Gram', '/images/rate-silver-bars.svg', 4)
) AS v(metal_slug, label, purity, price, weight_label, icon_url, display_order)
JOIN public.metals m ON m.slug = v.metal_slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.metal_rates mr WHERE mr.label = v.label
);

-- 6. Categories
INSERT INTO public.categories (name, slug, description, image_url, display_order, is_visible)
VALUES
  ('Gold Jewellery', 'gold-jewellery', 'Hallmarked 22K gold ornaments crafted with timeless Indian heritage.', '/images/cat-gold-necklace.jpg', 1, true),
  ('Silver Jewellery', 'silver-jewellery', 'Pure 925 and 999 silver payal, bracelets, coins, and gifting articles.', '/images/cat-silver.jpg', 2, true),
  ('Gold Rings', 'gold-rings', 'Classic, bridal, and solitaire-style gold rings for every occasion.', '/images/cat-ring.jpg', 3, true),
  ('Necklaces', 'necklaces', 'Chokers, rani haars, and delicate daily-wear gold chains & pendants.', '/images/cat-gold-necklace.jpg', 4, true),
  ('Bangles', 'bangles', 'Hand-carved kadas, bridal chudi sets, and everyday gold bangles.', '/images/cat-bangles.jpg', 5, true),
  ('Earrings', 'earrings', 'Traditional jhumkas, chandbalis, and diamond-studded drops.', '/images/cat-earrings.jpg', 6, true),
  ('Mangalsutra', 'mangalsutra', 'Sacred gold and black-bead mangalsutra designs blending tradition & grace.', '/images/cat-gold-necklace.jpg', 7, true),
  ('Bridal Jewellery', 'bridal-jewellery', 'Complete wedding sets crafted for royal Indian bridal celebrations.', '/images/hero-bridal.jpg', 8, true)
ON CONFLICT (slug) DO NOTHING;

-- 7. Sample Products & Product Images
INSERT INTO public.products (
  name, slug, sku, description, category_id, metal_id, metal_type, purity,
  weight_grams, weight_display, selling_price, original_price,
  availability, is_featured, is_published, display_order
)
SELECT
  p.name,
  p.slug,
  p.sku,
  p.description,
  c.id,
  m.id,
  p.metal_type,
  p.purity,
  p.weight_grams,
  p.weight_display,
  p.selling_price,
  p.original_price,
  p.availability,
  p.is_featured,
  true,
  p.display_order
FROM (
  VALUES
    (
      'Traditional Gold Necklace',
      'traditional-gold-necklace',
      'SSK-GN-101',
      'Exquisite 22K BIS hallmarked bridal gold necklace adorned with intricate filigree work, kundan drops, and heritage meenakari detailing.',
      'necklaces',
      'gold',
      'Gold',
      '22K (916)',
      34.500::numeric(10,3),
      '34.50 g',
      99999.00::numeric(12,2),
      125000.00::numeric(12,2),
      'in_stock',
      true,
      1
    ),
    (
      'Elegant Gold Ring',
      'elegant-gold-ring',
      'SSK-GR-102',
      'Refined 22K gold statement ring featuring delicate floral prongs and radiant stone accents designed for timeless elegance.',
      'gold-rings',
      'gold',
      'Gold',
      '22K (916)',
      5.250::numeric(10,3),
      '5.25 g',
      33999.00::numeric(12,2),
      45000.00::numeric(12,2),
      'in_stock',
      true,
      2
    ),
    (
      'Royal Gold Bangles Pair',
      'royal-gold-bangles-pair',
      'SSK-GB-103',
      'Hand-engraved pair of 22K gold bridal kadas accented with ruby-toned enamel and fine beaded gold borders.',
      'bangles',
      'gold',
      'Gold',
      '22K (916)',
      22.800::numeric(10,3),
      '22.80 g',
      65999.00::numeric(12,2),
      80000.00::numeric(12,2),
      'in_stock',
      true,
      3
    ),
    (
      'Diamond Drop Earrings',
      'diamond-drop-earrings',
      'SSK-DE-104',
      'Luminous natural diamond chandelier earrings crafted in 18K gold, offering brilliant sparkle for evening celebrations and receptions.',
      'earrings',
      'diamond',
      'Diamond',
      '18K / VVS-EF',
      8.400::numeric(10,3),
      '8.40 g',
      52999.00::numeric(12,2),
      75000.00::numeric(12,2),
      'in_stock',
      true,
      4
    ),
    (
      'Maharani Bridal Choker Set',
      'maharani-bridal-choker-set',
      'SSK-BR-105',
      'Grand wedding choker with matching jhumka earrings handcrafted in 22K pure gold. Available for bespoke bridal sizing.',
      'bridal-jewellery',
      'gold',
      'Gold',
      '22K (916)',
      68.000::numeric(10,3),
      '68.00 g',
      NULL::numeric(12,2),
      NULL::numeric(12,2),
      'made_to_order',
      false,
      5
    ),
    (
      'Heritage Gold Mangalsutra',
      'heritage-gold-mangalsutra',
      'SSK-MG-106',
      'Graceful double-strand black bead mangalsutra with an auspicious 22K gold lotus pendant.',
      'mangalsutra',
      'gold',
      'Gold',
      '22K (916)',
      14.200::numeric(10,3),
      '14.20 g',
      118500.00::numeric(12,2),
      132000.00::numeric(12,2),
      'in_stock',
      false,
      6
    ),
    (
      'Pure Silver Payal Pair',
      'pure-silver-payal-pair',
      'SSK-SV-107',
      'Traditional fine sterling silver anklets with soft ghungroo chimes and delicate floral links.',
      'silver-jewellery',
      'silver',
      'Silver',
      '925 Sterling',
      45.000::numeric(10,3),
      '45.00 g',
      6499.00::numeric(12,2),
      7500.00::numeric(12,2),
      'in_stock',
      false,
      7
    ),
    (
      'Temple Craft Gold Jhumkas',
      'temple-craft-gold-jhumkas',
      'SSK-ER-108',
      'Classic 22K gold temple jhumkas with pearl-cluster droplets and antique matte finish.',
      'earrings',
      'gold',
      'Gold',
      '22K (916)',
      11.600::numeric(10,3),
      '11.60 g',
      94500.00::numeric(12,2),
      NULL::numeric(12,2),
      'limited_stock',
      false,
      8
    )
) AS p(
  name, slug, sku, description, cat_slug, metal_slug, metal_type, purity,
  weight_grams, weight_display, selling_price, original_price, availability, is_featured, display_order
)
LEFT JOIN public.categories c ON c.slug = p.cat_slug
LEFT JOIN public.metals m ON m.slug = p.metal_slug
ON CONFLICT (slug) DO NOTHING;

-- Attach primary images for initial seeded products
INSERT INTO public.product_images (product_id, image_url, alt_text, is_primary, display_order)
SELECT pr.id, img.image_url, pr.name, true, 1
FROM (
  VALUES
    ('traditional-gold-necklace', '/images/cat-gold-necklace.jpg'),
    ('elegant-gold-ring', '/images/cat-ring.jpg'),
    ('royal-gold-bangles-pair', '/images/cat-bangles.jpg'),
    ('diamond-drop-earrings', '/images/cat-earrings.jpg'),
    ('maharani-bridal-choker-set', '/images/hero-bridal.jpg'),
    ('heritage-gold-mangalsutra', '/images/cat-gold-necklace.jpg'),
    ('pure-silver-payal-pair', '/images/cat-silver.jpg'),
    ('temple-craft-gold-jhumkas', '/images/cat-earrings.jpg')
) AS img(slug, image_url)
JOIN public.products pr ON pr.slug = img.slug
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_images pi WHERE pi.product_id = pr.id
);
