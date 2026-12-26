import { Link } from 'react-router-dom';
import { MessageCircle, Minus, Phone, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useStoreData } from '../contexts/StoreDataContext';
import { formatCurrency, formatTelHref } from '../lib/formatters';
import { buildCartWhatsAppUrl } from '../lib/whatsapp';
import { ImageWithFallback } from '../components/ImageWithFallback';

export function CartPage() {
  const {
    items,
    itemCount,
    estimatedTotal,
    hasPricedItems,
    hasUnpricedItems,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { settings } = useStoreData();

  const currency = settings?.currency_symbol ?? '₹';
  const whatsappUrl = buildCartWhatsAppUrl(items, settings);
  const telHref = formatTelHref(settings?.phone_number || '+919876543210');

  return (
    <div className="mx-auto max-w-none px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-burgundy">
            Your Jewellery Enquiry Cart
          </h1>
          <p className="mt-1 text-sm text-espresso/75">
            Review your selected pieces and send a single WhatsApp enquiry directly to our
            showroom. No login required.
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-semibold text-espresso/65 underline-offset-4 hover:text-red-700 hover:underline"
          >
            Clear All Items
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="glass-luxury-card rounded-3xl p-12 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-burgundy/65" />
          <h2 className="mt-3 font-display text-2xl font-bold text-espresso">
            Your cart is currently empty
          </h2>
          <p className="mt-2 text-sm text-espresso/70">
            Browse our gold, silver, diamond, and bridal collections to add items for enquiry.
          </p>
          <Link to="/products" className="btn-golden-glass mt-6 px-7 py-3 text-sm">
            Explore Jewellery Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.productId}
                className="glass-luxury-card flex flex-col gap-4 rounded-3xl p-4 sm:flex-row sm:items-center"
              >
                <Link
                  to={`/products/${item.slug}`}
                  className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-gold/35 bg-white"
                >
                  <ImageWithFallback
                    src={item.imageUrl}
                    fallbackSrc="/images/cat-gold-necklace.webp"
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    to={`/products/${item.slug}`}
                    className="font-display text-lg font-bold text-espresso hover:text-burgundy"
                  >
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-espresso/70">
                    {item.metalType}
                    {item.purity ? ` • ${item.purity}` : ''}
                    {item.weightDisplay ? ` • ${item.weightDisplay}` : ''}
                  </p>
                  <p className="mt-2 font-display text-lg font-bold text-burgundy">
                    {item.sellingPrice !== null
                      ? formatCurrency(item.sellingPrice, currency)
                      : 'Price on Request'}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="inline-flex items-center rounded-full border border-gold/50 bg-white px-2 py-1">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="p-1 text-espresso/75 hover:text-burgundy"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[28px] text-center text-sm font-bold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="p-1 text-espresso/75 hover:text-burgundy"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4">
            <div className="glass-luxury-card sticky top-24 rounded-3xl p-6">
              <h2 className="font-display text-xl font-bold text-burgundy">Enquiry Summary</h2>
              <div className="mt-4 space-y-2 border-b border-gold/30 pb-4 text-sm">
                <div className="flex justify-between text-espresso/80">
                  <span>Selected Pieces</span>
                  <span className="font-semibold">{itemCount}</span>
                </div>
                <div className="flex justify-between text-espresso/80">
                  <span>Estimated Total</span>
                  <span className="font-display text-lg font-bold text-burgundy">
                    {hasPricedItems
                      ? `${formatCurrency(estimatedTotal, currency)}${
                          hasUnpricedItems ? ' +' : ''
                        }`
                      : 'Price on Request'}
                  </span>
                </div>
              </div>

              {hasUnpricedItems && (
                <p className="mt-3 text-xs text-espresso/70">
                  Some items are marked &ldquo;Price on Request&rdquo;. Our team will confirm exact
                  making &amp; pricing on WhatsApp.
                </p>
              )}

              <div className="mt-5 flex flex-col gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-golden-glass w-full py-3 text-sm"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Message on WhatsApp</span>
                </a>

                <a href={telHref} className="btn-burgundy-glass w-full py-3 text-sm">
                  <Phone className="h-4 w-4" />
                  <span>Call Showroom</span>
                </a>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
