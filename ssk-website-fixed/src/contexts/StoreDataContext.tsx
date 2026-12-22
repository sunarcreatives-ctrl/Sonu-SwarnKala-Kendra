import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  CategoryRecord,
  HomepageSectionRecord,
  MetalRateRecord,
  MetalRecord,
  ProductRecord,
  StoreSettingsRecord,
  WebsiteThemeRecord,
} from '../types/database';
import { supabase } from '../lib/supabase';

interface StoreDataContextValue {
  settings: StoreSettingsRecord | null;
  theme: WebsiteThemeRecord | null;
  sections: Record<string, HomepageSectionRecord>;
  metalRates: MetalRateRecord[];
  metals: MetalRecord[];
  categories: CategoryRecord[];
  products: ProductRecord[];
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
}

const StoreDataContext = createContext<StoreDataContextValue | undefined>(undefined);

function hexToRgbChannels(hex: string): string | null {
  const cleaned = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  const r = Number.parseInt(cleaned.slice(0, 2), 16);
  const g = Number.parseInt(cleaned.slice(2, 4), 16);
  const b = Number.parseInt(cleaned.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

function applyThemeCssVariables(theme: WebsiteThemeRecord | null) {
  if (!theme || typeof document === 'undefined') return;
  const root = document.documentElement;
  const pairs: Array<[string, string, string]> = [
    ['--color-primary', '--rgb-primary', theme.primary_color],
    ['--color-primary-dark', '--rgb-primary-dark', theme.primary_dark_color],
    ['--color-gold', '--rgb-gold', theme.gold_color],
    ['--color-gold-light', '--rgb-gold-light', theme.gold_light_color],
    ['--color-cream-bg', '--rgb-cream-bg', theme.cream_bg_color],
    ['--color-surface', '--rgb-surface', theme.surface_color],
    ['--color-text-dark', '--rgb-text-dark', theme.text_dark_color],
  ];
  for (const [hexVar, rgbVar, hexVal] of pairs) {
    root.style.setProperty(hexVar, hexVal);
    const channels = hexToRgbChannels(hexVal);
    if (channels) {
      root.style.setProperty(rgbVar, channels);
    }
  }
  root.style.setProperty('--glass-opacity', String(theme.glass_opacity));
}

export function StoreDataProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<StoreSettingsRecord | null>(null);
  const [theme, setTheme] = useState<WebsiteThemeRecord | null>(null);
  const [sections, setSections] = useState<Record<string, HomepageSectionRecord>>({});
  const [metalRates, setMetalRates] = useState<MetalRateRecord[]>([]);
  const [metals, setMetals] = useState<MetalRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [
        settingsRes,
        themeRes,
        sectionsRes,
        ratesRes,
        metalsRes,
        categoriesRes,
        productsRes,
      ] = await Promise.all([
        supabase.from('store_settings').select('*').limit(1).maybeSingle(),
        supabase.from('website_theme').select('*').limit(1).maybeSingle(),
        supabase
          .from('homepage_sections')
          .select('*')
          .eq('is_visible', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('metal_rates')
          .select('*')
          .eq('is_enabled', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('metals')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('categories')
          .select('*')
          .eq('is_visible', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('products')
          .select(
            `
            *,
            category:categories(*),
            metal:metals(*),
            product_images(*)
          `,
          )
          .eq('is_published', true)
          .order('display_order', { ascending: true })
          .order('created_at', { ascending: false }),
      ]);

      const firstError =
        settingsRes.error ||
        themeRes.error ||
        sectionsRes.error ||
        ratesRes.error ||
        metalsRes.error ||
        categoriesRes.error ||
        productsRes.error;

      if (firstError) {
        throw new Error(firstError.message);
      }

      const nextSettings = (settingsRes.data as StoreSettingsRecord | null) ?? null;
      const nextTheme = (themeRes.data as WebsiteThemeRecord | null) ?? null;

      setSettings(nextSettings);
      setTheme(nextTheme);
      applyThemeCssVariables(nextTheme);

      const sectionMap: Record<string, HomepageSectionRecord> = {};
      for (const sec of (sectionsRes.data ?? []) as HomepageSectionRecord[]) {
        sectionMap[sec.section_key] = sec;
      }
      setSections(sectionMap);

      setMetalRates((ratesRes.data ?? []) as MetalRateRecord[]);
      setMetals((metalsRes.data ?? []) as MetalRecord[]);
      setCategories((categoriesRes.data ?? []) as CategoryRecord[]);
      setProducts((productsRes.data ?? []) as ProductRecord[]);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to load store catalogue from Supabase.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  return (
    <StoreDataContext.Provider
      value={{
        settings,
        theme,
        sections,
        metalRates,
        metals,
        categories,
        products,
        loading,
        error,
        refreshData,
      }}
    >
      {children}
    </StoreDataContext.Provider>
  );
}

export function useStoreData(): StoreDataContextValue {
  const ctx = useContext(StoreDataContext);
  if (!ctx) {
    throw new Error('useStoreData must be used within a StoreDataProvider');
  }
  return ctx;
}
