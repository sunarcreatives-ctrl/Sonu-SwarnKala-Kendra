import { Link } from 'react-router-dom';
import { MetalRateStrip } from '../components/MetalRateStrip';
import { useSeo } from '../lib/seo';

export function RatesPage() {
  useSeo(
    'Gold Rate & Silver Rate in Ballia | Sonu Swarnkala Kendra',
    'Gold rate and silver rate in Ballia at Sonu Swarnkala Kendra: 18K, 22K, 24K gold and silver prices with update date.',
  );

  return (
    <div className="pb-10">
      <div className="mx-auto max-w-none px-4 pt-8 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-burgundy">
          Gold and Silver Rate in Ballia
        </h1>
        <p className="mt-2 text-sm text-espresso/80">
          Rates maintained by Sonu Swarnkala Kendra, Okdenganj Chauraha, Town Hall Road, Ballia.
          Each card shows the date it was last updated.
        </p>
      </div>
      <MetalRateStrip />
      <div className="mx-auto max-w-none px-4 pt-6 sm:px-6 lg:px-8">
        <Link to="/products" className="btn-golden-glass px-6 py-2.5 text-sm">
          View Gold &amp; Silver Jewellery
        </Link>
      </div>
    </div>
  );
}
