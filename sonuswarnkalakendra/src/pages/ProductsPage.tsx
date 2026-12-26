import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Filter, Search, X } from 'lucide-react';
import { useStoreData } from '../contexts/StoreDataContext';
import { ProductCard } from '../components/ProductCard';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'newest';

export function ProductsPage() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const collection = searchParams.get('collection');
  const { products, categories, metals, loading } = useStoreData();

  const initialQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);
  const [selectedMetal, setSelectedMetal] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === categorySlug) ?? null,
    [categories, categorySlug],
  );

  const filteredProducts = useMemo(() => {
    const q = (searchParams.get('q') ?? query).trim().toLowerCase();

    const list = products.filter((p) => {
      if (collection === 'ladies' && p.collection_type !== 'ladies') return false;
      if (collection === 'gents' && p.collection_type !== 'gents') return false;
      if (categorySlug && p.category?.slug !== categorySlug) return false;
      if (selectedMetal !== 'all' && p.metal_type.toLowerCase() !== selectedMetal.toLowerCase()) {
        return false;
      }
      if (q) {
        const haystack = `${p.name} ${p.description ?? ''} ${p.metal_type} ${p.purity ?? ''} ${
          p.category?.name ?? ''
        }`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') {
        const pa = a.selling_price ?? Number.MAX_SAFE_INTEGER;
        const pb = b.selling_price ?? Number.MAX_SAFE_INTEGER;
        return Number(pa) - Number(pb);
      }
      if (sortBy === 'price_desc') {
        const pa = a.selling_price ?? -1;
        const pb = b.selling_price ?? -1;
        return Number(pb) - Number(pa);
      }
      if (sortBy === 'newest') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
      return a.display_order - b.display_order;
    });
  }, [products, categorySlug, collection, selectedMetal, sortBy, searchParams, query]);

  const handleSearchChange = (value: string) => {
    setQuery(value);
    if (value.trim()) {
      setSearchParams({ q: value });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="mx-auto max-w-none px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb & Heading */}
      <div className="glass-luxury-card mb-8 rounded-3xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-espresso/70">
          <Link to="/" className="hover:text-burgundy">
            Home
          </Link>
          <span>/</span>
          <Link to="/products" className="hover:text-burgundy">
            Products
          </Link>
          {activeCategory && (
            <>
              <span>/</span>
              <span className="font-semibold text-burgundy">{activeCategory.name}</span>
            </>
          )}
        </div>

        <h1 className="mt-2 font-display text-3xl font-bold text-burgundy sm:text-4xl">
          {activeCategory ? activeCategory.name : collection === 'ladies' ? 'Ladies Jewellery Collection' : collection === 'gents' ? 'Gents Jewellery Collection' : 'All Jewellery Collection'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-espresso/75">
          {activeCategory?.description ||
            'Explore hallmarked gold, silver, diamond, and bridal ornaments from Sonu Swarn Kala Kendra, Ballia.'}
        </p>

        {/* Ladies / Gents collection selector */}
        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/products?collection=ladies" className={`rounded-full px-4 py-2 text-xs font-semibold transition ${collection === 'ladies' ? 'btn-burgundy-glass' : 'glass-gold-pill text-espresso'}`}>Ladies Jewellery</Link>
          <Link to="/products?collection=gents" className={`rounded-full px-4 py-2 text-xs font-semibold transition ${collection === 'gents' ? 'btn-burgundy-glass' : 'glass-gold-pill text-espresso'}`}>Gents Jewellery</Link>
          <Link to="/products" className={`rounded-full px-4 py-2 text-xs font-semibold transition ${!collection ? 'btn-burgundy-glass' : 'glass-gold-pill text-espresso'}`}>All Jewellery</Link>
        </div>

        {/* Category Pills */}
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            to="/products"
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              !categorySlug ? 'btn-burgundy-glass' : 'glass-gold-pill text-espresso'
            }`}
          >
            All Categories
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/categories/${cat.slug}`}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                categorySlug === cat.slug
                  ? 'btn-burgundy-glass'
                  : 'glass-gold-pill text-espresso hover:text-burgundy'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        {/* Search, Metal Filter & Sort */}
        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-burgundy/70" />
            <input
              type="search"
              value={query}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search necklaces, rings, 22K gold, bridal..."
              className="luxury-input pl-10 pr-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-espresso/50 hover:text-burgundy"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 md:col-span-3">
            <Filter className="h-4 w-4 shrink-0 text-burgundy/70" />
            <select
              value={selectedMetal}
              onChange={(e) => setSelectedMetal(e.target.value)}
              aria-label="Filter by metal"
              className="luxury-input"
            >
              <option value="all">All Metals</option>
              {metals.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="luxury-input"
            >
              <option value="featured">Sort: Featured First</option>
              <option value="newest">Sort: Latest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading && products.length === 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
            <div key={idx} className="glass-luxury-card h-96 animate-pulse rounded-3xl" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="glass-luxury-card rounded-3xl p-12 text-center">
          <p className="font-display text-xl font-bold text-espresso">No matching jewellery found</p>
          <p className="mt-2 text-sm text-espresso/70">
            Try clearing your search filter or exploring another category.
          </p>
          <Link
            to="/products"
            onClick={() => {
              handleSearchChange('');
              setSelectedMetal('all');
            }}
            className="btn-golden-glass mt-5 px-6 py-2.5 text-sm"
          >
            Reset Filters
          </Link>
        </div>
      ) : (
        <>
          <p className="mb-4 text-xs font-medium text-espresso/70">
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
          </p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
