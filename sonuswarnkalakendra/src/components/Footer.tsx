import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Phone, Youtube } from 'lucide-react';
import { useStoreData } from '../contexts/StoreDataContext';
import { formatTelHref } from '../lib/formatters';
import { normalizeWhatsAppNumber } from '../lib/whatsapp';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { settings } = useStoreData();

  const storeName = settings?.store_name || 'Sonu Swarn Kala Kendra';
  const tagline = settings?.tagline || 'Tradition • Elegance • Trust';
  const sinceText = settings?.since_text || 'A Symbol of Trust Since 1990';
  const phone = settings?.phone_number || '+91 98765 43210';
  const email = settings?.email || 'contact@sonuswarnkalakendra.com';
  const fullAddress = `${settings?.address_line || 'Okdenganj Chauraha, Town Hall Road'}, ${
    settings?.city || 'Ballia'
  }, ${settings?.state || 'Uttar Pradesh'}${settings?.pincode ? ` - ${settings.pincode}` : ''}, ${
    settings?.country || 'India'
  }`;
  const copyright =
    settings?.footer_copyright || '© 2026 Sonu Swarn Kala Kendra. All Rights Reserved.';

  const whatsappDirect = `https://wa.me/${normalizeWhatsAppNumber(
    settings?.whatsapp_number || '919876543210',
  )}`;

  return (
    <footer className="mt-16 border-t-2 border-gold/60 bg-gradient-to-br from-[#6B111C] via-[#7A1622] to-[#46080F] text-white">
      <div className="mx-auto max-w-none px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <BrandLogo logoUrl={settings?.logo_url} storeName={storeName} light />
              <div>
                <h2 className="font-display text-lg font-bold tracking-wide text-gold-light">
                  {storeName.toUpperCase()}
                </h2>
                <p className="text-xs tracking-[0.14em] text-white/80">{tagline}</p>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-white/75">
              Trusted showroom for BIS Hallmarked 22K Gold, Certified Diamond &amp; Pure Silver
              jewellery in Ballia, Uttar Pradesh.
            </p>
          </div>

          {/* Quick Links (Public routes only — never expose /admin) */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-gold-light">
              Quick Links
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-white/85">
              <li>
                <Link to="/" className="transition hover:text-gold-light">
                  &rsaquo; Home
                </Link>
              </li>
              <li>
                <Link to="/gold-silver-rate" className="transition hover:text-gold-light">
                  &rsaquo; Gold &amp; Silver Rate
                </Link>
              </li>
              <li>
                <Link to="/products" className="transition hover:text-gold-light">
                  &rsaquo; All Products
                </Link>
              </li>
              <li>
                <a href="/#categories" className="transition hover:text-gold-light">
                  &rsaquo; Categories
                </a>
              </li>
              <li>
                <a href="/#about" className="transition hover:text-gold-light">
                  &rsaquo; About Us
                </a>
              </li>
              <li>
                <a href="/#contact" className="transition hover:text-gold-light">
                  &rsaquo; Contact Us
                </a>
              </li>
              <li>
                <Link to="/cart" className="transition hover:text-gold-light">
                  &rsaquo; Enquiry Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Us */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-gold-light">
              Contact Us
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs text-white/85">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-light" />
                <a href={formatTelHref(phone)} className="hover:text-gold-light">
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-light" />
                <a href={`mailto:${email}`} className="break-all hover:text-gold-light">
                  {email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-light" />
                <span>{fullAddress}</span>
              </li>
            </ul>
          </div>

          {/* Follow Us & Trust */}
          <div className="flex flex-col justify-between lg:col-span-2">
            <div>
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-gold-light">
                Follow Us
              </h3>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {settings?.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 bg-white/10 text-gold-light transition hover:bg-gold hover:text-burgundy-dark"
                  >
                    <Facebook className="h-4 w-4" />
                  </a>
                )}
                {settings?.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 bg-white/10 text-gold-light transition hover:bg-gold hover:text-burgundy-dark"
                  >
                    <Instagram className="h-4 w-4" />
                  </a>
                )}
                {settings?.youtube_url && (
                  <a
                    href={settings.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 bg-white/10 text-gold-light transition hover:bg-gold hover:text-burgundy-dark"
                  >
                    <Youtube className="h-4 w-4" />
                  </a>
                )}
                <a
                  href={settings?.whatsapp_channel_url || whatsappDirect}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 bg-white/10 text-gold-light transition hover:bg-gold hover:text-burgundy-dark"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              </div>
            </div>

            <p className="mt-6 font-serif text-lg italic text-gold-light lg:text-right">
              {sinceText}
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-gold/30 pt-4 text-center text-xs text-white/70 sm:text-left">
          {copyright}
        </div>
      </div>
    </footer>
  );
}
