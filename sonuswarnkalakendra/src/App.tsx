import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { supabaseConfigError } from './lib/supabase';
import { ToastProvider } from './contexts/ToastContext';
import { AuthProvider } from './contexts/AuthContext';
import { StoreDataProvider } from './contexts/StoreDataContext';
import { CartProvider } from './contexts/CartContext';
import { ConfigErrorScreen } from './components/ConfigErrorScreen';
import { PublicLayout } from './components/PublicLayout';
const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })));
const ProductsPage = lazy(() => import('./pages/ProductsPage').then((module) => ({ default: module.ProductsPage })));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage').then((module) => ({ default: module.ProductDetailPage })));
const CartPage = lazy(() => import('./pages/CartPage').then((module) => ({ default: module.CartPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((module) => ({ default: module.NotFoundPage })));
const RatesPage = lazy(() => import('./pages/RatesPage').then((module) => ({ default: module.RatesPage })));
const AdminPage = lazy(() => import('./pages/admin/AdminPage').then((module) => ({ default: module.AdminPage })));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

export function App() {
  if (supabaseConfigError) {
    return <ConfigErrorScreen message={supabaseConfigError} />;
  }

  return (
    <ToastProvider>
      <AuthProvider>
        <StoreDataProvider>
          <CartProvider>
            <BrowserRouter>
              <ScrollToTop />
              <Suspense fallback={<div className="flex min-h-[50vh] items-center justify-center text-sm text-espresso/70">Loading Sonu Swarnkala Kendra…</div>}>
                <Routes>
                  <Route path="/admin" element={<AdminPage />} />
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/products" element={<ProductsPage />} />
                    <Route path="/products/:slug" element={<ProductDetailPage />} />
                    <Route path="/categories/:categorySlug" element={<ProductsPage />} />
                    <Route path="/gold-silver-rate" element={<RatesPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </BrowserRouter>
          </CartProvider>
        </StoreDataProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
