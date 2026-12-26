import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gem,
  Hammer,
  HeartHandshake,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { useSeo } from '../lib/seo';
import { useStoreData } from '../contexts/StoreDataContext';
import { formatTelHref } from '../lib/formatters';
import { normalizeWhatsAppNumber } from '../lib/whatsapp';
import { MetalRateStrip } from '../components/MetalRateStrip';
import { HeroBanner } from '../components/HeroBanner';
import { CategoryStrip } from '../components/CategoryStrip';
import { ProductCard } from '../components/ProductCard';
import { ImageWithFallback } from '../components/ImageWithFallback';

function PillarIcon({ name }: { name: string }) {
  switch (name) {
    case 'gem':
      return <Gem className="h-6 w-6 text-burgundy" />;
    case 'hammer':
      return <Hammer className="h-6 w-6 text-burgundy" />;
    case 'heart':
      return <HeartHandshake className="h-6 w-6 text-burgundy" />;
    default:
      return <ShieldCheck className="h-6 w-6 text-burgundy" />;
  }
}

export function HomePage() {
  const { products, categories, sections, settings, loading, error, refreshData } =
    useStoreData();
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('all');

  const featuredProducts = useMemo(
    () => products.filter((p) => p.is_featured).slice(0, 8),
    [products],
  );

  const displayedCatalog = useMemo(() => {
    const base =
      selectedCategorySlug === 'all'
        ? products
        : products.filter((p) => p.category?.slug === selectedCategorySlug);
    return base.slice(0, 8);
  }, [products, selectedCategorySlug]);

  useSeo(
    'Sonu Swarnkala Kendra Ballia | Gold & Silver Jewellery, Gems & Stones',
    'Sonu Swarnkala Kendra, Ballia: gold jewellery, silver jewellery, gems and stones, gold rate and silver rate. Okdenganj Chauraha, Town Hall Road.',
  );

  const aboutSection = sections.about;
  const whySection = sections.why_choose_us;
  const locationSection = sections.location;

  const pillars = whySection?.metadata?.pillars ?? [
    { icon: 'shield', title: 'Trusted Jewellery Store', subtitle: 'Shop With Confidence' },
    { icon: 'gem', title: 'Premium Quality', subtitle: 'Pure Gold & Silver' },
    { icon: 'hammer', title: 'Beautiful Craftsmanship', subtitle: 'Timeless Designs' },
    { icon: 'heart', title: 'Customer Satisfaction', subtitle: 'Our Priority' },
  ];

  const aboutHighlights = aboutSection?.metadata?.highlights ?? [
    '100% BIS 916 Hallmarked Gold',
    'Transparent Weight & Making Charges',
    'Custom Bridal & Trousseau Craftsmanship',
    'Trusted by Families Across Ballia',
  ];

  const phone = settings?.phone_number || '+91 98765 43210';
  const whatsappDirect = `https://wa.me/${normalizeWhatsAppNumber(
    settings?.whatsapp_number || '919876543210',
  )}?text=${encodeURIComponent(
    `Namaste ${settings?.store_name || 'Sonu Swarn Kala Kendra'}, I would like to enquire about your jewellery collection.`,
  )}`;
  const email = settings?.email || 'contact@sonuswarnkalakendra.com';
  const fullAddress = `${settings?.address_line || 'Okdenganj Chauraha, Town Hall Road'}, ${
    settings?.city || 'Ballia'
  }, ${settings?.state || 'Uttar Pradesh'}${settings?.pincode ? ` - ${settings.pincode}` : ''}, ${
    settings?.country || 'India'
  }`;
  const mapsUrl =
    settings?.google_maps_url ||
    'https://maps.google.com/?q=Okdenganj+Chauraha+Town+Hall+Road+Ballia+Uttar+Pradesh+India';

  return (
    <div>
      {error && (
        <div className="mx-auto max-w-none px-4 pt-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>Could not load latest store data: {error}</span>
            </div>
            <button
              type="button"
              onClick={() => void refreshData()}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-red-800 shadow-sm hover:bg-red-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        </div>
      )}

      {/* 2. Gold & Silver Rate Display */}
      <MetalRateStrip />

      {/* 3. Hero Banner */}
      <HeroBanner />

      {/* 4. Product Categories */}
      <CategoryStrip />

      {/* 5. Featured Jewellery */}
      <section className="mx-auto max-w-none px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-center gap-4 text-center">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold to-gold/60" />
          <h2 className="font-display text-2xl font-bold text-burgundy sm:text-3xl">
            ✦ Featured Products ✦
          </h2>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-gold to-gold/60" />
        </div>

        {loading && featuredProducts.length === 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="glass-luxury-card h-96 animate-pulse rounded-3xl" />
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="glass-luxury-card rounded-3xl p-8 text-center text-sm text-espresso/70">
            No featured products are currently highlighted. Browse all products below.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 6. All Products Showcase */}
      <section className="mx-auto max-w-none px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
              Curated Showcase
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-burgundy sm:text-3xl">
              Explore All Jewellery
            </h2>
          </div>

          <Link to="/products" className="btn-golden-glass px-5 py-2 text-xs sm:text-sm">
            View Full Catalogue →
          </Link>
        </div>

        {/* Category filter pills */}
        {categories.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategorySlug('all')}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                selectedCategorySlug === 'all'
                  ? 'btn-burgundy-glass'
                  : 'glass-gold-pill text-espresso hover:text-burgundy'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategorySlug(cat.slug)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  selectedCategorySlug === cat.slug
                    ? 'btn-burgundy-glass'
                    : 'glass-gold-pill text-espresso hover:text-burgundy'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {displayedCatalog.length === 0 ? (
          <div className="glass-luxury-card rounded-3xl p-10 text-center">
            <p className="font-display text-lg font-semibold text-espresso">
              No products found in this selection
            </p>
            <p className="mt-1 text-xs text-espresso/70">
              Try another category or view the complete catalogue.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {displayedCatalog.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 8. Why Choose Us Strip */}
      {(!whySection || whySection.is_visible) && (
        <section className="mx-auto max-w-none px-4 py-6 sm:px-6 lg:px-8">
          <div className="glass-luxury-card rounded-3xl p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {pillars.map((pillar, idx) => (
                <div
                  key={`${pillar.title}-${idx}`}
                  className="flex items-center gap-3.5 rounded-2xl border border-gold/25 bg-white/75 p-4"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-gold/50 bg-gradient-to-br from-gold-light/60 to-gold/30 shadow-inner">
                    <PillarIcon name={pillar.icon} />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-espresso sm:text-base">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-espresso/70">{pillar.subtitle}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. About Our Shop */}
      {(!aboutSection || aboutSection.is_visible) && (
        <section id="about" className="mx-auto max-w-none px-4 py-10 sm:px-6 lg:px-8">
          <div className="glass-luxury-card overflow-hidden rounded-[2rem]">
            <div className="grid grid-cols-1 items-center lg:grid-cols-12">
              <div className="h-72 sm:h-96 lg:col-span-5 lg:h-full">
                <ImageWithFallback
                  src={aboutSection?.image_url || '/images/cat-gold-necklace.webp'}
                  fallbackSrc="/images/cat-gold-necklace.webp"
                  alt={aboutSection?.title || 'About Sonu Swarn Kala Kendra'}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-10 lg:col-span-7">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
                  {aboutSection?.subtitle || 'About Sonu Swarn Kala Kendra'}
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-burgundy sm:text-3xl">
                  {aboutSection?.title || 'A Heritage of Purity & Fine Craftsmanship'}
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-espresso/85 sm:text-base">
                  {aboutSection?.body ||
                    'Located in the heart of Ballia at Okdenganj Chauraha, Town Hall Road, Sonu Swarn Kala Kendra has been a trusted destination for generations of families seeking BIS Hallmarked 22K gold, bridal ornaments, antique polki sets, and pure silver silverware.'}
                </p>

                <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {aboutHighlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-center gap-2 text-xs font-semibold text-espresso sm:text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-burgundy" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a href="#location" className="btn-golden-glass px-6 py-2.5 text-sm">
                    {aboutSection?.cta_primary_label || 'Visit Our Showroom'}
                  </a>
                  <Link to="/products" className="btn-burgundy-glass px-6 py-2.5 text-sm">
                    {aboutSection?.cta_secondary_label || 'Browse Jewellery'}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-none px-4 py-6 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-bold text-burgundy">
          Sonu Swarnkala Kendra: Gold, Silver, Gems &amp; Stones in Ballia
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-espresso/85">
          Sonu Swarnkala Kendra (सोनू स्वर्णकला केन्द्र) is a jewellery shop at Okdenganj Chauraha,
          Town Hall Road, Ballia. Visit us for gold jewellery, silver jewellery, and gems and
          stones. Check the{' '}
          <Link to="/gold-silver-rate" className="font-semibold text-burgundy underline">
            gold rate and silver rate in Ballia
          </Link>
          .
        </p>
      </section>

      {/* 9 & 10. Contact Information & Store Location */}
      <section id="contact" className="mx-auto max-w-none px-4 py-8 sm:px-6 lg:px-8">
        <div id="location" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Contact Card */}
          <div className="glass-luxury-card rounded-3xl p-6 sm:p-8 lg:col-span-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
              Showroom Assistance
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-burgundy sm:text-3xl">
              Contact Information
            </h2>
            <p className="mt-2 text-sm text-espresso/75">
              Speak directly with our jewellery specialists for bridal appointments, custom weight
              orders, and latest showroom availability.
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3.5 rounded-2xl border border-gold/30 bg-white/80 p-4">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-espresso/60">
                    Phone Number
                  </p>
                  <a
                    href={formatTelHref(phone)}
                    className="font-display text-lg font-bold text-espresso hover:text-burgundy"
                  >
                    {phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-gold/30 bg-white/80 p-4">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-espresso/60">
                    Email
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="break-all text-sm font-semibold text-espresso hover:text-burgundy"
                  >
                    {email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-gold/30 bg-white/80 p-4">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-espresso/60">
                    Showroom Hours
                  </p>
                  <p className="text-sm font-semibold text-espresso">
                    {settings?.opening_hours || 'Mon – Sun: 10:30 AM – 8:30 PM'}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a href={formatTelHref(phone)} className="btn-golden-glass px-6 py-2.5 text-sm">
                <Phone className="h-4 w-4" />
                <span>Call Showroom</span>
              </a>
              <a
                href={whatsappDirect}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-burgundy-glass px-6 py-2.5 text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Message on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Store Location Card */}
          <div className="glass-luxury-card flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
                {locationSection?.subtitle || 'Store Location'}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-burgundy sm:text-3xl">
                {locationSection?.title || 'Visit Our Showroom in Ballia'}
              </h2>
              <p className="mt-2 text-sm text-espresso/75">
                {locationSection?.body ||
                  'Experience our complete bridal and daily-wear jewellery collection in person.'}
              </p>

              <div className="mt-5 flex items-start gap-3.5 rounded-2xl border border-gold/40 bg-gradient-to-br from-white to-gold-light/25 p-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" />
                <div>
                  <p className="font-display text-base font-bold text-espresso">
                    {settings?.store_name || 'Sonu Swarn Kala Kendra'}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-espresso/85">{fullAddress}</p>
                </div>
              </div>
            </div>

            {settings?.google_maps_embed_url ? (
              <div className="mt-5 overflow-hidden rounded-2xl border border-gold/40">
                <iframe
                  title="Sonu Swarn Kala Kendra Store Location"
                  src={settings.google_maps_embed_url}
                  className="h-52 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            ) : (
              <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-gold/60 bg-gradient-to-br from-cream to-gold-light/30 p-6 text-center">
                <MapPin className="h-8 w-8 text-burgundy" />
                <p className="mt-2 font-display text-base font-bold text-espresso">
                  Okdenganj Chauraha, Town Hall Road
                </p>
                <p className="text-xs text-espresso/75">Ballia, Uttar Pradesh, India</p>
              </div>
            )}

            <div className="mt-5">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-golden-glass w-full py-2.5 text-sm"
              >
                <span>Get Directions on Google Maps</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
