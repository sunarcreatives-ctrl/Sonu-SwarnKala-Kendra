import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react';
import type { ProductRecord } from '../types/database';
import { supabase } from '../lib/supabase';
import { useStoreData } from '../contexts/StoreDataContext';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import {
  calculateDiscountPercentage,
  formatAvailabilityLabel,
  formatCurrency,
  formatTelHref,
  getSortedProductImages,
} from '../lib/formatters';
import { buildProductWhatsAppUrl } from '../lib/whatsapp';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { ProductCard } from '../components/ProductCard';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { products, settings } = useStoreData();
  const { addToCart, setIsCartOpen } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<ProductRecord | null>(() =>
    products.find((p) => p.slug === slug) ?? null,
  );
  const [loading, setLoading] = useState<boolean>(!product);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setActiveImageIndex(0);
    setQuantity(1);

    const cached = products.find((p) => p.slug === slug);
    if (cached) {
      setProduct(cached);
      setLoading(false);
      return;
    }

    if (!supabase || !slug) {
      setLoading(false);
      return;
    }

    let isCancelled = false;
    setLoading(true);
    setError(null);

    void supabase
      .from('products')
      .select(
        `
        *,
        category:categories(*),
        metal:metals(*),
        product_images(*)
      `,
      )
      .eq('slug', slug)
      .eq('is_published', true)
      .maybeSingle()
      .then(({ data, error: fetchErr }) => {
        if (isCancelled) return;
        if (fetchErr) {
          setError(fetchErr.message);
        } else {
          setProduct((data as ProductRecord | null) ?? null);
        }
        setLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [slug, products]);

  if (loading) {
    return (
      <div className="mx-auto max-w-none px-4 py-10 sm:px-6 lg:px-8">
        <div className="glass-luxury-card h-[480px] animate-pulse rounded-[2rem]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="glass-luxury-card rounded-3xl p-8">
          <h1 className="font-display text-2xl font-bold text-burgundy">Unable to Load Product</h1>
          <p className="mt-2 text-sm text-espresso/75">{error}</p>
          <Link to="/products" className="btn-golden-glass mt-5 px-6 py-2.5 text-sm">
            Back to All Products
          </Link>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="glass-luxury-card rounded-3xl p-10">
          <h1 className="font-display text-2xl font-bold text-burgundy">Product Not Found</h1>
          <p className="mt-2 text-sm text-espresso/75">
            This jewellery item may have been removed or is currently unavailable.
          </p>
          <Link to="/products" className="btn-golden-glass mt-6 px-6 py-2.5 text-sm">
            Browse Collection
          </Link>
        </div>
      </div>
    );
  }

  const images = getSortedProductImages(product);
  const activeImage = images[activeImageIndex]?.image_url || '/images/cat-gold-necklace.webp';
  const currency = settings?.currency_symbol ?? '₹';
  const discount = calculateDiscountPercentage(product.original_price, product.selling_price);
  const whatsappUrl = buildProductWhatsAppUrl(product, settings);
  const telHref = formatTelHref(settings?.phone_number || '+919876543210');

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category_id === product.category_id)
    .slice(0, 4);

  const handleAdd = () => {
    addToCart(product, quantity);
    showToast('Added to Cart', 'success', `${quantity} × ${product.name}`);
    setIsCartOpen(true);
  };

  return (
    <div className="mx-auto max-w-none px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-burgundy hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Jewellery
        </Link>
        {product.category && (
          <Link
            to={`/categories/${product.category.slug}`}
            className="rounded-full border border-gold/40 bg-white/80 px-3 py-1 text-xs font-semibold text-espresso hover:text-burgundy"
          >
            {product.category.name}
          </Link>
        )}
      </div>

      <div className="glass-luxury-card overflow-hidden rounded-[2rem] p-5 sm:p-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-6">
            <div className="relative aspect-square overflow-hidden rounded-3xl border border-gold/40 bg-white">
              {discount !== null && (
                <span className="absolute right-4 top-4 z-10 rounded-full bg-gradient-to-r from-burgundy to-burgundy-dark px-3 py-1 text-xs font-bold text-white shadow">
                  {discount}% OFF
                </span>
              )}
              <ImageWithFallback
                src={activeImage}
                fallbackSrc="/images/cat-gold-necklace.webp"
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>

            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-5 gap-2.5">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`aspect-square overflow-hidden rounded-xl border-2 bg-white transition ${
                      idx === activeImageIndex
                        ? 'border-burgundy shadow-md'
                        : 'border-gold/30 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ImageWithFallback
                      src={img.image_url}
                      fallbackSrc="/images/cat-gold-necklace.webp"
                      alt={img.alt_text || `${product.name} view ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Actions */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-gold/25 px-3 py-1 text-xs font-semibold text-espresso">
                  {product.metal_type}
                </span>
                {product.purity && (
                  <span className="rounded-full bg-burgundy/10 px-3 py-1 text-xs font-semibold text-burgundy">
                    {product.purity}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {formatAvailabilityLabel(product.availability)}
                </span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-bold text-espresso sm:text-4xl">
                {product.name}
              </h1>

              {product.sku && (
                <p className="mt-1 text-xs font-medium text-espresso/60">SKU: {product.sku}</p>
              )}

              {/* Price */}
              <div className="mt-5 rounded-2xl border border-gold/40 bg-white/80 p-4">
                {product.selling_price !== null ? (
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="font-display text-3xl font-bold text-burgundy">
                      {formatCurrency(product.selling_price, currency)}
                    </span>
                    {product.original_price !== null &&
                      Number(product.original_price) > Number(product.selling_price) && (
                        <span className="text-lg text-espresso/45 line-through">
                          {formatCurrency(product.original_price, currency)}
                        </span>
                      )}
                  </div>
                ) : (
                  <p className="font-display text-2xl font-bold text-burgundy">Price on Request</p>
                )}
                <p className="mt-1 text-xs text-espresso/65">
                  Final showroom invoice reflects live bullion weight &amp; applicable taxes.
                </p>
              </div>

              {/* Specifications */}
              <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl border border-gold/30 bg-white/75 p-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-espresso/60">
                    Metal Type
                  </dt>
                  <dd className="mt-0.5 font-semibold text-espresso">{product.metal_type}</dd>
                </div>
                <div className="rounded-2xl border border-gold/30 bg-white/75 p-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-espresso/60">
                    Purity
                  </dt>
                  <dd className="mt-0.5 font-semibold text-espresso">
                    {product.purity || 'Hallmarked'}
                  </dd>
                </div>
                <div className="rounded-2xl border border-gold/30 bg-white/75 p-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-espresso/60">
                    Approx. Weight
                  </dt>
                  <dd className="mt-0.5 font-semibold text-espresso">
                    {product.weight_display ||
                      (product.weight_grams ? `${product.weight_grams} g` : 'Ask Showroom')}
                  </dd>
                </div>
                <div className="rounded-2xl border border-gold/30 bg-white/75 p-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-espresso/60">
                    Category
                  </dt>
                  <dd className="mt-0.5 font-semibold text-espresso">
                    {product.category?.name || 'Fine Jewellery'}
                  </dd>
                </div>
              </dl>

              {product.description && (
                <div className="mt-5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-burgundy">
                    Craftsmanship &amp; Details
                  </h2>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-espresso/85">
                    {product.description}
                  </p>
                </div>
              )}
            </div>

            {/* Quantity & Contact CTAs */}
            <div className="mt-7 space-y-3 border-t border-gold/30 pt-5">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-gold/50 bg-white px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-1.5 text-espresso/75 hover:text-burgundy"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[32px] text-center text-sm font-bold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="p-1.5 text-espresso/75 hover:text-burgundy"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="btn-golden-glass flex-1 py-3 text-sm"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>Add to Cart</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a href={telHref} className="btn-golden-glass py-3 text-sm">
                  <Phone className="h-4 w-4" />
                  <span>Call Now</span>
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-golden-glass py-3 text-sm"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Message on WhatsApp</span>
                </a>
              </div>

              <p className="flex items-center gap-2 text-xs text-espresso/70">
                <ShieldCheck className="h-4 w-4 text-burgundy" />
                <span>
                  100% authentic jewellery from {settings?.store_name || 'Sonu Swarn Kala Kendra'},{' '}
                  {settings?.city || 'Ballia'}.
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Jewellery */}
      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 font-display text-2xl font-bold text-burgundy">
            You May Also Adore
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
