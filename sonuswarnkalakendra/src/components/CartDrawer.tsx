import { Link } from 'react-router-dom';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useStoreData } from '../contexts/StoreDataContext';
import { formatCurrency } from '../lib/formatters';
import { buildCartWhatsAppUrl } from '../lib/whatsapp';
import { ImageWithFallback } from './ImageWithFallback';

export function CartDrawer() {
  const {
    items,
    itemCount,
    estimatedTotal,
    hasPricedItems,
    hasUnpricedItems,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { settings } = useStoreData();

  if (!isCartOpen) return null;

  const currency = settings?.currency_symbol ?? '₹';
  const whatsappUrl = buildCartWhatsAppUrl(items, settings);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className="flex h-full w-full max-w-md flex-col border-l border-gold/50 bg-cream shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gold/30 bg-white/80 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-burgundy" />
            <h2 className="font-display text-lg font-bold text-espresso">
              Your Selection ({itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close cart"
            className="rounded-full p-1.5 text-espresso/70 transition hover:bg-burgundy/10 hover:text-burgundy"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-white text-burgundy/70">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-display text-lg font-semibold text-espresso">
                Your enquiry cart is empty
              </p>
              <p className="mt-1 max-w-xs text-xs text-espresso/70">
                Add gold, silver, or bridal pieces to compare selections and send a single
                WhatsApp enquiry to our showroom.
              </p>
              <Link
                to="/products"
                onClick={() => setIsCartOpen(false)}
                className="btn-golden-glass mt-5 px-6 py-2.5 text-xs"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="glass-luxury-card flex gap-3 rounded-2xl p-3"
                >
                  <Link
                    to={`/products/${item.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-gold/30 bg-white"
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
                      onClick={() => setIsCartOpen(false)}
                      className="line-clamp-1 font-display text-sm font-bold text-espresso hover:text-burgundy"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-espresso/70">
                      {item.metalType}
                      {item.purity ? ` • ${item.purity}` : ''}
                      {item.weightDisplay ? ` • ${item.weightDisplay}` : ''}
                    </p>
                    <p className="mt-1 text-sm font-bold text-burgundy">
                      {item.sellingPrice !== null
                        ? formatCurrency(item.sellingPrice, currency)
                        : 'Price on Request'}
                    </p>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-gold/45 bg-white px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1 text-espresso/75 hover:text-burgundy"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[24px] text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-1 text-espresso/75 hover:text-burgundy"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-full p-1.5 text-espresso/50 transition hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-gold/35 bg-white/90 p-5">
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-sm font-medium text-espresso/80">Estimated Total</span>
              <span className="font-display text-xl font-bold text-burgundy">
                {hasPricedItems
                  ? `${formatCurrency(estimatedTotal, currency)}${
                      hasUnpricedItems ? ' +' : ''
                    }`
                  : 'Price on Request'}
              </span>
            </div>
            {hasUnpricedItems && (
              <p className="mb-3 text-[11px] text-espresso/65">
                Includes items marked &ldquo;Price on Request&rdquo;. Our showroom will share exact
                valuation on WhatsApp.
              </p>
            )}

            <div className="flex flex-col gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-golden-glass w-full py-3 text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Message on WhatsApp</span>
              </a>

              <div className="flex items-center justify-between gap-2 pt-1">
                <Link
                  to="/cart"
                  onClick={() => setIsCartOpen(false)}
                  className="text-xs font-semibold text-burgundy underline-offset-4 hover:underline"
                >
                  View Full Cart Page
                </Link>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-espresso/60 hover:text-red-700"
                >
                  Clear Selection
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
