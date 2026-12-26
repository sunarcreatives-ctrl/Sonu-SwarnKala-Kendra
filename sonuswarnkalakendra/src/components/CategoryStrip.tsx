import { Link } from 'react-router-dom';
import { useStoreData } from '../contexts/StoreDataContext';
import { ImageWithFallback } from './ImageWithFallback';

export function CategoryStrip() {
  const { categories, loading } = useStoreData();

  if (loading && categories.length === 0) {
    return (
      <section className="mx-auto max-w-none px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="glass-luxury-card h-32 animate-pulse rounded-2xl" />
          ))}
        </div>
      </section>
    );
  }

  if (categories.length === 0) {
    return null;
  }

  return (
    <section id="categories" className="mx-auto max-w-none px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-burgundy sm:text-2xl">
          Jewellery Categories
        </h2>
        <Link
          to="/products"
          className="text-xs font-semibold uppercase tracking-wider text-burgundy underline-offset-4 hover:underline"
        >
          View All →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/categories/${category.slug}`}
            className="glass-luxury-card group flex flex-col items-center rounded-2xl p-2.5 text-center transition duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-luxury"
          >
            <div className="aspect-square w-full overflow-hidden rounded-xl border border-gold/25 bg-white">
              <ImageWithFallback
                src={category.image_url}
                fallbackSrc="/images/cat-gold-necklace.webp"
                alt={category.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
            <span className="mt-2 line-clamp-1 text-xs font-semibold text-espresso transition group-hover:text-burgundy sm:text-[13px]">
              {category.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
