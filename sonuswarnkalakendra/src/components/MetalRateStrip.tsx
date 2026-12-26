import { Clock, TrendingUp } from 'lucide-react';
import { useStoreData } from '../contexts/StoreDataContext';
import { formatCurrency, formatDateShort } from '../lib/formatters';
import { ImageWithFallback } from './ImageWithFallback';

export function MetalRateStrip() {
  const { metalRates, settings, loading } = useStoreData();
  const currency = settings?.currency_symbol ?? '₹';

  if (loading && metalRates.length === 0) {
    return (
      <section aria-label="Store metal rates" className="mx-auto max-w-none px-4 py-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="glass-gold-pill h-24 animate-pulse rounded-2xl border border-gold/30"
            />
          ))}
        </div>
      </section>
    );
  }

  if (metalRates.length === 0) {
    return null;
  }

  return (
    <section aria-label="Store metal rates" className="mx-auto max-w-none px-4 pt-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metalRates.map((rate) => (
          <div
            key={rate.id}
            className="glass-gold-pill group flex items-center gap-3.5 rounded-2xl px-4 py-3 transition duration-300 hover:-translate-y-0.5 hover:shadow-luxury"
          >
            <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl bg-white/80 p-1.5 shadow-inner">
              <ImageWithFallback
                src={rate.icon_url}
                fallbackSrc="/images/rate-gold-bars.svg"
                alt={rate.label}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="truncate text-xs font-bold uppercase tracking-wider text-espresso">
                  {rate.label}
                </h2>
                {rate.purity && (
                  <span className="shrink-0 rounded-full bg-burgundy/10 px-2 py-0.5 text-[10px] font-semibold text-burgundy">
                    {rate.purity}
                  </span>
                )}
              </div>
              <p className="mt-0.5 font-display text-xl font-bold leading-tight text-burgundy">
                {formatCurrency(rate.price, currency)}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-espresso/75">
                <span className="inline-flex items-center gap-1 font-medium">
                  <TrendingUp className="h-3 w-3 text-gold-dark" />
                  {rate.weight_label}
                </span>
                <span className="text-gold-dark">•</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3 text-espresso/55" />
                  {formatDateShort(rate.rate_updated_at)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-right text-[11px] text-espresso/60">
        Store-maintained indicative bullion &amp; jewellery rates. Confirm final making &amp; GST at showroom.
      </p>
    </section>
  );
}
