import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
      <div className="glass-luxury-card w-full rounded-[2rem] p-10">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-dark">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-burgundy">Page Not Found</h1>
        <p className="mt-2 text-sm text-espresso/75">
          The page you are looking for does not exist or has moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-golden-glass px-6 py-2.5 text-sm">
            Return Home
          </Link>
          <Link to="/products" className="btn-burgundy-glass px-6 py-2.5 text-sm">
            Browse Jewellery
          </Link>
        </div>
      </div>
    </div>
  );
}
