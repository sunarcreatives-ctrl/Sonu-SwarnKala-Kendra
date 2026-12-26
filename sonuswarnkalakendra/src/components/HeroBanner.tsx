import { Link } from 'react-router-dom';
import { ArrowRight, Phone, Sparkles } from 'lucide-react';
import { useStoreData } from '../contexts/StoreDataContext';
import { formatTelHref } from '../lib/formatters';
import { ImageWithFallback } from './ImageWithFallback';

export function HeroBanner() {
  const { sections, settings } = useStoreData();
  const hero = sections.hero;

  if (hero && !hero.is_visible) {
    return null;
  }

  const title = hero?.title || 'Elegance That Lasts Forever';
  const subtitle =
    hero?.subtitle || 'Discover Exquisite Jewellery Crafted With Love & Tradition';
  const body =
    hero?.body ||
    'BIS Hallmarked Gold, Certified Diamond & Pure Silver Jewellery crafted for weddings, festivals, and cherished everyday moments.';
  const eyebrow =
    (typeof hero?.metadata?.eyebrow === 'string' && hero.metadata.eyebrow) ||
    `${settings?.store_name || 'Sonu Swarn Kala Kendra'} • ${settings?.city || 'Ballia'}`;
  const badge =
    (typeof hero?.metadata?.badge === 'string' && hero.metadata.badge) ||
    'BIS 916 Hallmarked Purity';

  const primaryLabel = hero?.cta_primary_label || 'Explore Collection';
  const primaryUrl = hero?.cta_primary_url || '/products';
  const secondaryLabel = hero?.cta_secondary_label || 'Contact Us';
  const secondaryUrl = hero?.cta_secondary_url || '#contact';

  // Split title cleanly so second half highlights in deep burgundy italic
  const words = title.split(' ');
  const splitPoint = Math.max(1, Math.floor(words.length / 2));
  const topLine = words.slice(0, splitPoint).join(' ');
  const highlightLine = words.slice(splitPoint).join(' ');

  const phoneHref = formatTelHref(settings?.phone_number || '+919876543210');

  return (
    <section className="mx-auto max-w-none px-4 py-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[2rem] border border-gold/50 bg-gradient-to-br from-[#FFFDF8] via-[#FAF0DC] to-[#F3E1BE] shadow-luxury">
        {/* Decorative background glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-1/3 h-64 w-64 rounded-full bg-burgundy/15 blur-3xl"
        />

        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="z-10 px-6 pb-2 pt-8 sm:px-10 lg:col-span-6 lg:py-14 lg:pl-12 lg:pr-4">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold/50 bg-white/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-burgundy shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
              <span>{eyebrow}</span>
            </div>

            <h1 className="font-serif text-4xl font-semibold leading-[1.08] text-espresso sm:text-5xl lg:text-6xl">
              <span className="block italic font-medium text-espresso/90">{topLine}</span>
              <span className="mt-1 block font-display italic font-bold text-burgundy">
                {highlightLine}
              </span>
            </h1>

            <p className="mt-4 font-serif text-lg italic text-espresso/90 sm:text-xl">
              {subtitle}
            </p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-espresso/75">
              {body}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              {primaryUrl.startsWith('#') ? (
                <a href={primaryUrl} className="btn-golden-glass px-7 py-3 text-sm sm:text-base">
                  <span>{primaryLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
              ) : (
                <Link to={primaryUrl} className="btn-golden-glass px-7 py-3 text-sm sm:text-base">
                  <span>{primaryLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              {secondaryUrl.startsWith('#') ? (
                <a href={secondaryUrl} className="btn-burgundy-glass px-7 py-3 text-sm sm:text-base">
                  <Phone className="h-4 w-4" />
                  <span>{secondaryLabel}</span>
                </a>
              ) : (
                <a href={phoneHref} className="btn-burgundy-glass px-7 py-3 text-sm sm:text-base">
                  <Phone className="h-4 w-4" />
                  <span>{secondaryLabel}</span>
                </a>
              )}
            </div>

            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-gold/35 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-espresso/85">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              <span>{badge}</span>
            </div>
          </div>

          {/* Right Jewellery Visual */}
          <div className="relative h-72 sm:h-96 lg:col-span-6 lg:h-[440px]">
            <div className="absolute inset-0 bg-gradient-to-t from-burgundy/20 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#FAF0DC] lg:via-transparent lg:to-transparent" />
            <ImageWithFallback
              src={hero?.image_url || '/images/hero-bridal.webp'}
              fallbackSrc="/images/hero-bridal.webp"
              alt={title}
              width={1200}
              height={900}
              loading="eager"
              fetchPriority="high"
              className="h-full w-full object-cover object-center"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
