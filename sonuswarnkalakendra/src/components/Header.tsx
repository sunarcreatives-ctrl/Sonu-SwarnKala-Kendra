import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Home, Menu, Search, ShoppingCart, X } from 'lucide-react';
import { useStoreData } from '../contexts/StoreDataContext';
import { useCart } from '../contexts/CartContext';
import { BrandLogo } from './BrandLogo';

export function Header() {
  const { settings, categories } = useStoreData();
  const { itemCount, setIsCartOpen } = useCart();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const storeName = settings?.store_name || 'Sonu Swarn Kala Kendra';
  const tagline = settings?.tagline || 'Tradition • Elegance • Trust';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
    setMobileMenuOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'btn-burgundy-glass text-white shadow-sm'
        : 'text-espresso/90 hover:bg-gold/15 hover:text-burgundy'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-gold/35 bg-cream/90 backdrop-blur-lg">
      <div className="mx-auto flex max-w-none items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand Logo & Title */}
        <Link to="/" className="flex items-center gap-3">
          <BrandLogo logoUrl={settings?.logo_url} storeName={storeName} />
          <div className="min-w-0">
            <span className="block truncate font-display text-base font-bold tracking-wide text-espresso sm:text-lg">
              {storeName.toUpperCase()}
            </span>
            <span className="block truncate text-[11px] font-medium tracking-[0.14em] text-burgundy/85">
              {tagline}
            </span>
          </div>
        </Link>

        {/* Desktop Glass Navigation */}
        <nav
          aria-label="Main navigation"
          className="glass-gold-pill hidden items-center gap-1 rounded-full p-1 lg:flex"
        >
          <NavLink to="/" end className={navLinkClass}>
            <Home className="h-3.5 w-3.5" />
            <span>Home</span>
          </NavLink>

          <NavLink to="/products" className={navLinkClass}>
            <span>All Products</span>
          </NavLink>
          <NavLink to="/products?collection=ladies" className={navLinkClass}>
            <span>Ladies</span>
          </NavLink>
          <NavLink to="/products?collection=gents" className={navLinkClass}>
            <span>Gents</span>
          </NavLink>

          <div
            className="relative"
            onMouseEnter={() => setCategoriesOpen(true)}
            onMouseLeave={() => setCategoriesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setCategoriesOpen((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-sm font-medium text-espresso/90 transition hover:bg-gold/15 hover:text-burgundy"
            >
              <span>Categories</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {categoriesOpen && categories.length > 0 && (
              <div className="glass-luxury-card absolute left-0 top-full mt-2 w-60 rounded-2xl p-2 shadow-luxury">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/categories/${cat.slug}`}
                    onClick={() => setCategoriesOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-espresso transition hover:bg-gold/15 hover:text-burgundy"
                  >
                    <span>{cat.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <a
            href="/#about"
            className="inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium text-espresso/90 transition hover:bg-gold/15 hover:text-burgundy"
          >
            About Us
          </a>

          <a
            href="/#contact"
            className="inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium text-espresso/90 transition hover:bg-gold/15 hover:text-burgundy"
          >
            Contact Us
          </a>
        </nav>

        {/* Search + Cart + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-burgundy/70" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Jewellery..."
              aria-label="Search Jewellery"
              className="w-48 rounded-full border border-gold/45 bg-white/85 py-1.5 pl-9 pr-4 text-sm text-espresso placeholder:text-espresso/45 focus:w-56 focus:border-burgundy focus:outline-none focus:ring-2 focus:ring-gold/30 lg:w-52"
            />
          </form>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open shopping cart with ${itemCount} items`}
            className="glass-gold-pill relative inline-flex h-10 w-10 items-center justify-center rounded-full text-burgundy transition hover:border-burgundy/50 hover:shadow-gold-glow"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-burgundy px-1 text-[11px] font-bold text-white shadow">
                {itemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="glass-gold-pill inline-flex h-10 w-10 items-center justify-center rounded-full text-burgundy lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-gold/30 bg-cream/95 px-4 pb-5 pt-3 backdrop-blur-lg lg:hidden">
          <form onSubmit={handleSearch} className="relative mb-3">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-burgundy/70" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Jewellery..."
              className="w-full rounded-full border border-gold/45 bg-white py-2 pl-10 pr-4 text-sm text-espresso focus:border-burgundy focus:outline-none"
            />
          </form>

          <div className="flex flex-col gap-1.5">
            <NavLink
              to="/"
              end
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-espresso hover:bg-gold/15"
            >
              Home
            </NavLink>
            <NavLink
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-espresso hover:bg-gold/15"
            >
              All Products
            </NavLink>
            <NavLink to="/products?collection=ladies" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3.5 py-2 text-sm font-medium text-espresso hover:bg-gold/15">
              Ladies Jewellery
            </NavLink>
            <NavLink to="/products?collection=gents" onClick={() => setMobileMenuOpen(false)} className="rounded-xl px-3.5 py-2 text-sm font-medium text-espresso hover:bg-gold/15">
              Gents Jewellery
            </NavLink>
            <NavLink
              to="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-espresso hover:bg-gold/15"
            >
              Shopping Cart ({itemCount})
            </NavLink>
            <a
              href="/#about"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-espresso hover:bg-gold/15"
            >
              About Us
            </a>
            <a
              href="/#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-espresso hover:bg-gold/15"
            >
              Contact Us
            </a>

            {categories.length > 0 && (
              <div className="mt-2 border-t border-gold/25 pt-2">
                <p className="px-3.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-burgundy/80">
                  Categories
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/categories/${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-xl bg-white/75 px-3 py-1.5 text-xs font-medium text-espresso hover:bg-gold/20"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
