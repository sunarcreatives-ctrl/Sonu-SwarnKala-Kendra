import { Link } from 'react-router-dom';
import { MessageCircle, Phone, ShoppingCart } from 'lucide-react';
import type { ProductRecord } from '../types/database';
import {
  calculateDiscountPercentage,
  formatAvailabilityLabel,
  formatCurrency,
  formatTelHref,
  getPrimaryProductImage,
} from '../lib/formatters';
import { buildProductWhatsAppUrl } from '../lib/whatsapp';
import { useStoreData } from '../contexts/StoreDataContext';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { ImageWithFallback } from './ImageWithFallback';

export function ProductCard({ product }: { product: ProductRecord }) {
  const { settings } = useStoreData();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const currency = settings?.currency_symbol ?? '₹';
  const discount = calculateDiscountPercentage(product.original_price, product.selling_price);
  const imageUrl = getPrimaryProductImage(product);
  const whatsappUrl = buildProductWhatsAppUrl(product, settings);
  const telHref = formatTelHref(settings?.phone_number || '+919876543210');

  const handleAdd = () => {
    addToCart(product, 1);
    showToast('Added to Cart', 'success', `${product.name} added to your enquiry cart.`);
  };

  return (
    <article className="glass-luxury-card group relative flex flex-col overflow-hidden rounded-3xl p-3.5 transition duration-300 hover:-translate-y-1 hover:border-gold/80 hover:shadow-luxury">
      {/* Discount or Availability Badge */}
      <div className="absolute right-5 top-5 z-10 flex flex-col items-end gap-1">
        {discount !== null && (
          <span className="rounded-full bg-gradient-to-r from-burgundy to-burgundy-dark px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white shadow">
            {discount}% OFF
          </span>
        )}
        {product.availability !== 'in_stock' && (
          <span className="rounded-full border border-gold/60 bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-burgundy shadow-sm">
            {formatAvailabilityLabel(product.availability)}
          </span>
        )}
      </div>

      {/* Product Photo */}
      <Link
        to={`/products/${product.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-gold/30 bg-white"
      >
        <ImageWithFallback
          src={imageUrl}
          fallbackSrc="/images/cat-gold-necklace.webp"
          alt={product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </Link>

      {/* Metadata & Title */}
      <div className="mt-3 flex flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-espresso/70">
          <span className="rounded-full bg-gold/20 px-2 py-0.5 text-espresso">
            {product.metal_type}
          </span>
          {product.purity && (
            <span className="rounded-full bg-burgundy/10 px-2 py-0.5 text-burgundy">
              {product.purity}
            </span>
          )}
          {(product.weight_display || product.weight_grams) && (
            <span>• {product.weight_display || `${product.weight_grams} g`}</span>
          )}
        </div>

        <Link to={`/products/${product.slug}`} className="mt-2 block">
          <h3 className="line-clamp-2 font-display text-lg font-bold leading-snug text-espresso transition group-hover:text-burgundy">
            {product.name}
          </h3>
        </Link>

        {/* Pricing */}
        <div className="mt-2">
          {product.selling_price !== null ? (
            <div className="flex flex-wrap items-baseline gap-2">
              {product.original_price !== null &&
                Number(product.original_price) > Number(product.selling_price) && (
                  <span className="text-sm text-espresso/45 line-through">
                    {formatCurrency(product.original_price, currency)}
                  </span>
                )}
              <span className="font-display text-xl font-bold text-burgundy">
                {formatCurrency(product.selling_price, currency)}
              </span>
            </div>
          ) : (
            <span className="inline-block rounded-full border border-gold/50 bg-gold-light/40 px-3 py-1 text-xs font-bold uppercase tracking-wider text-burgundy">
              Price on Request
            </span>
          )}
        </div>

        {/* Golden Liquid Glass Action Buttons */}
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleAdd}
            className="btn-golden-glass w-full py-2 text-xs sm:text-sm"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Add to Cart</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <a
              href={telHref}
              className="btn-golden-glass px-3 py-2 text-xs"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Call Now</span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-golden-glass px-3 py-2 text-xs"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
