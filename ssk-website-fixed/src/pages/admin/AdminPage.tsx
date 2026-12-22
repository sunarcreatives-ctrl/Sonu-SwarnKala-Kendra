import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Coins,
  ExternalLink,
  FolderTree,
  Gem,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Package,
  Palette,
  Settings,
  Share2,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import type {
  CategoryRecord,
  HomepageSectionRecord,
  MetalRateRecord,
  MetalRecord,
  ProductRecord,
} from '../../types/database';
import { useSeo } from '../../lib/seo';
import { useAuth } from '../../contexts/AuthContext';
import { useStoreData } from '../../contexts/StoreDataContext';
import { useToast } from '../../contexts/ToastContext';
import { supabase } from '../../lib/supabase';
import { BrandLogo } from '../../components/BrandLogo';
import { AdminLoginView } from '../../components/admin/AdminLoginView';
import { AdminProductsTab } from '../../components/admin/AdminProductsTab';
import { AdminCategoriesTab } from '../../components/admin/AdminCategoriesTab';
import { AdminMetalRatesTab } from '../../components/admin/AdminMetalRatesTab';
import { AdminMetalsTab } from '../../components/admin/AdminMetalsTab';
import { AdminStoreAndSocialTab } from '../../components/admin/AdminStoreAndSocialTab';
import { AdminAppearanceTab } from '../../components/admin/AdminAppearanceTab';
import { AdminHomepageTab } from '../../components/admin/AdminHomepageTab';
import { AdminImagesTab } from '../../components/admin/AdminImagesTab';
import { AdminSettingsTab } from '../../components/admin/AdminSettingsTab';

type AdminSectionId =
  | 'overview'
  | 'products'
  | 'categories'
  | 'metal-rates'
  | 'metals'
  | 'store'
  | 'appearance'
  | 'homepage'
  | 'images'
  | 'social'
  | 'settings';

const NAV_ITEMS: Array<{
  id: AdminSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Product Management', icon: Package },
  { id: 'categories', label: 'Category Management', icon: FolderTree },
  { id: 'metal-rates', label: 'Metal Rate Management', icon: TrendingUp },
  { id: 'metals', label: 'Metal Management', icon: Coins },
  { id: 'store', label: 'Store Information', icon: Store },
  { id: 'appearance', label: 'Website Appearance', icon: Palette },
  { id: 'homepage', label: 'Homepage Management', icon: LayoutTemplate },
  { id: 'images', label: 'Image Management', icon: ImageIcon },
  { id: 'social', label: 'Social Media Management', icon: Share2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminPage() {
  const { isAdmin, isPasswordRecovery, loading: authLoading, adminProfile, signOut } = useAuth();
  const { settings, theme, refreshData: refreshPublicData } = useStoreData();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<AdminSectionId>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Admin datasets include unpublished/hidden/draft rows protected by Admin RLS
  const [adminProducts, setAdminProducts] = useState<ProductRecord[]>([]);
  const [adminCategories, setAdminCategories] = useState<CategoryRecord[]>([]);
  const [adminRates, setAdminRates] = useState<MetalRateRecord[]>([]);
  const [adminMetals, setAdminMetals] = useState<MetalRecord[]>([]);
  const [adminSections, setAdminSections] = useState<HomepageSectionRecord[]>([]);
  const [loadingAdminData, setLoadingAdminData] = useState(false);

  const loadAdminData = useCallback(async () => {
    if (!supabase || !isAdmin) return;
    setLoadingAdminData(true);
    try {
      const [prodRes, catRes, rateRes, metalRes, secRes] = await Promise.all([
        supabase
          .from('products')
          .select('*, category:categories(*), metal:metals(*), product_images(*)')
          .order('display_order', { ascending: true })
          .order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('display_order', { ascending: true }),
        supabase.from('metal_rates').select('*').order('display_order', { ascending: true }),
        supabase.from('metals').select('*').order('display_order', { ascending: true }),
        supabase.from('homepage_sections').select('*').order('display_order', { ascending: true }),
      ]);

      const err =
        prodRes.error || catRes.error || rateRes.error || metalRes.error || secRes.error;
      if (err) throw err;

      setAdminProducts((prodRes.data ?? []) as ProductRecord[]);
      setAdminCategories((catRes.data ?? []) as CategoryRecord[]);
      setAdminRates((rateRes.data ?? []) as MetalRateRecord[]);
      setAdminMetals((metalRes.data ?? []) as MetalRecord[]);
      setAdminSections((secRes.data ?? []) as HomepageSectionRecord[]);
    } catch (err) {
      showToast(
        'Failed to load admin records',
        'error',
        err instanceof Error ? err.message : 'Database query failed.',
      );
    } finally {
      setLoadingAdminData(false);
    }
  }, [isAdmin, showToast]);

  useEffect(() => {
    if (isAdmin) {
      void loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  const handleDataChanged = useCallback(async () => {
    await Promise.all([loadAdminData(), refreshPublicData()]);
  }, [loadAdminData, refreshPublicData]);

  const handleLogout = async () => {
    try {
      await signOut();
      showToast('Logged out', 'info');
    } catch (err) {
      showToast('Logout failed', 'error', err instanceof Error ? err.message : 'Error');
    }
  };

  useSeo('Admin', 'Store administration', true);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <div className="glass-luxury-card rounded-3xl px-8 py-6 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-burgundy border-t-transparent" />
          <p className="mt-3 text-sm font-semibold text-espresso">
            Verifying Administrator Access...
          </p>
        </div>
      </div>
    );
  }

  if (!isAdmin || isPasswordRecovery) {
    return <AdminLoginView />;
  }

  const currencySymbol = settings?.currency_symbol ?? '₹';
  const publishedCount = adminProducts.filter((p) => p.is_published).length;
  const featuredCount = adminProducts.filter((p) => p.is_featured).length;
  const visibleCategoryCount = adminCategories.filter((c) => c.is_visible).length;
  const enabledRateCount = adminRates.filter((r) => r.is_enabled).length;

  return (
    <div className="min-h-screen bg-cream">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-gold/40 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle admin menu"
              className="rounded-xl border border-gold/40 p-2 text-burgundy lg:hidden"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <BrandLogo
              logoUrl={settings?.logo_url}
              storeName={settings?.store_name || 'Sonu Swarn Kala Kendra'}
              size="sm"
            />
            <div>
              <p className="font-display text-sm font-bold text-burgundy sm:text-base">
                {settings?.store_name || 'Sonu Swarn Kala Kendra'} — Admin
              </p>
              <p className="text-[11px] text-espresso/65">
                Signed in as {adminProfile?.full_name} ({adminProfile?.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-cream px-3.5 py-1.5 text-xs font-semibold text-espresso hover:border-burgundy hover:text-burgundy"
            >
              <span>View Storefront</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="btn-burgundy-glass px-4 py-1.5 text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar */}
        <aside
          className={`${
            mobileNavOpen ? 'block' : 'hidden'
          } lg:col-span-3 lg:block`}
        >
          <nav
            aria-label="Admin sections"
            className="glass-luxury-card sticky top-20 space-y-1 rounded-3xl p-3"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-xs font-semibold transition sm:text-sm ${
                    isActive
                      ? 'btn-burgundy-glass text-white'
                      : 'text-espresso/85 hover:bg-gold/15 hover:text-burgundy'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div className="border-t border-gold/25 pt-2">
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-xs font-semibold text-red-700 transition hover:bg-red-50 sm:text-sm"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Panel */}
        <main className="lg:col-span-9">
          {loadingAdminData && adminProducts.length === 0 ? (
            <div className="glass-luxury-card flex h-72 items-center justify-center rounded-3xl">
              <div className="text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-burgundy border-t-transparent" />
                <p className="mt-3 text-xs font-semibold text-espresso/75">
                  Loading store management data...
                </p>
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-burgundy sm:text-3xl">
                      Dashboard Overview
                    </h1>
                    <p className="text-xs text-espresso/75">
                      Real-time summary of your Supabase jewellery catalogue, rates, and storefront
                      configuration.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="glass-luxury-card rounded-3xl p-5">
                      <p className="text-xs font-semibold uppercase text-espresso/60">
                        Total Products
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold text-burgundy">
                        {adminProducts.length}
                      </p>
                      <p className="mt-1 text-xs text-espresso/70">
                        {publishedCount} published • {featuredCount} featured
                      </p>
                    </div>

                    <div className="glass-luxury-card rounded-3xl p-5">
                      <p className="text-xs font-semibold uppercase text-espresso/60">Categories</p>
                      <p className="mt-2 font-display text-3xl font-bold text-burgundy">
                        {adminCategories.length}
                      </p>
                      <p className="mt-1 text-xs text-espresso/70">
                        {visibleCategoryCount} visible on storefront
                      </p>
                    </div>

                    <div className="glass-luxury-card rounded-3xl p-5">
                      <p className="text-xs font-semibold uppercase text-espresso/60">Metal Rates</p>
                      <p className="mt-2 font-display text-3xl font-bold text-burgundy">
                        {adminRates.length}
                      </p>
                      <p className="mt-1 text-xs text-espresso/70">
                        {enabledRateCount} active rate cards
                      </p>
                    </div>

                    <div className="glass-luxury-card rounded-3xl p-5">
                      <p className="text-xs font-semibold uppercase text-espresso/60">Metal Types</p>
                      <p className="mt-2 font-display text-3xl font-bold text-burgundy">
                        {adminMetals.length}
                      </p>
                      <p className="mt-1 text-xs text-espresso/70">Custom &amp; classic metals</p>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="glass-luxury-card rounded-3xl p-6">
                    <h2 className="font-display text-lg font-bold text-espresso">Quick Actions</h2>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveTab('products')}
                        className="btn-golden-glass px-5 py-2.5 text-xs"
                      >
                        <Gem className="h-4 w-4" />
                        <span>Manage Products</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('metal-rates')}
                        className="btn-golden-glass px-5 py-2.5 text-xs"
                      >
                        <TrendingUp className="h-4 w-4" />
                        <span>Update Today&apos;s Gold &amp; Silver Rates</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('store')}
                        className="btn-burgundy-glass px-5 py-2.5 text-xs"
                      >
                        <Store className="h-4 w-4" />
                        <span>Edit Store Contact &amp; WhatsApp</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'products' && (
                <AdminProductsTab
                  products={adminProducts}
                  categories={adminCategories}
                  metals={adminMetals}
                  currencySymbol={currencySymbol}
                  onChanged={handleDataChanged}
                />
              )}

              {activeTab === 'categories' && (
                <AdminCategoriesTab
                  categories={adminCategories}
                  onChanged={handleDataChanged}
                />
              )}

              {activeTab === 'metal-rates' && (
                <AdminMetalRatesTab
                  rates={adminRates}
                  metals={adminMetals}
                  currencySymbol={currencySymbol}
                  onChanged={handleDataChanged}
                />
              )}

              {activeTab === 'metals' && (
                <AdminMetalsTab metals={adminMetals} onChanged={handleDataChanged} />
              )}

              {(activeTab === 'store' || activeTab === 'social') && (
                <AdminStoreAndSocialTab
                  mode={activeTab}
                  settings={settings}
                  onChanged={handleDataChanged}
                />
              )}

              {activeTab === 'appearance' && (
                <AdminAppearanceTab
                  theme={theme}
                  settings={settings}
                  onChanged={handleDataChanged}
                />
              )}

              {activeTab === 'homepage' && (
                <AdminHomepageTab sections={adminSections} onChanged={handleDataChanged} />
              )}

              {activeTab === 'images' && <AdminImagesTab />}

              {activeTab === 'settings' && <AdminSettingsTab />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
