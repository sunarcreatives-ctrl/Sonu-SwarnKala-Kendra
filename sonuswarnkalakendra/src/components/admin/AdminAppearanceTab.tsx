import React, { useEffect, useState } from 'react';
import { RotateCcw, Save, Upload } from 'lucide-react';
import type { StoreSettingsRecord, WebsiteThemeRecord } from '../../types/database';
import { getRequiredSupabaseClient } from '../../lib/supabase';
import { uploadWebsiteMedia } from '../../lib/storage';
import { useToast } from '../../contexts/ToastContext';
import { BrandLogo } from '../BrandLogo';

interface AdminAppearanceTabProps {
  theme: WebsiteThemeRecord | null;
  settings: StoreSettingsRecord | null;
  onChanged: () => Promise<void>;
}

const DEFAULT_THEME = {
  primary_color: '#7A1622',
  primary_dark_color: '#520B13',
  gold_color: '#D4AF37',
  gold_light_color: '#F4E2B0',
  cream_bg_color: '#FBF6EC',
  surface_color: '#FFFFFF',
  text_dark_color: '#2C1810',
  glass_opacity: '0.74',
};

export function AdminAppearanceTab({ theme, settings, onChanged }: AdminAppearanceTabProps) {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [form, setForm] = useState(DEFAULT_THEME);

  useEffect(() => {
    if (!theme) return;
    setForm({
      primary_color: theme.primary_color,
      primary_dark_color: theme.primary_dark_color,
      gold_color: theme.gold_color,
      gold_light_color: theme.gold_light_color,
      cream_bg_color: theme.cream_bg_color,
      surface_color: theme.surface_color,
      text_dark_color: theme.text_dark_color,
      glass_opacity: String(theme.glass_opacity),
    });
  }, [theme]);

  const handleSaveTheme = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = getRequiredSupabaseClient();
      const { error } = await supabase.from('website_theme').upsert(
        {
          singleton_key: true,
          primary_color: form.primary_color,
          primary_dark_color: form.primary_dark_color,
          gold_color: form.gold_color,
          gold_light_color: form.gold_light_color,
          cream_bg_color: form.cream_bg_color,
          surface_color: form.surface_color,
          text_dark_color: form.text_dark_color,
          glass_opacity: Number(form.glass_opacity) || 0.74,
        },
        { onConflict: 'singleton_key' },
      );
      if (error) throw error;
      showToast('Website theme updated', 'success');
      await onChanged();
    } catch (err) {
      showToast('Save failed', 'error', err instanceof Error ? err.message : 'Theme error.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingLogo(true);
    try {
      const uploaded = await uploadWebsiteMedia(file, 'logo');
      const supabase = getRequiredSupabaseClient();
      const { error } = await supabase
        .from('store_settings')
        .update({
          logo_url: uploaded.publicUrl,
          logo_storage_path: uploaded.storagePath,
        })
        .eq('singleton_key', true);
      if (error) throw error;
      showToast('Store logo updated', 'success');
      await onChanged();
    } catch (err) {
      showToast('Logo upload failed', 'error', err instanceof Error ? err.message : 'Error');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleClearLogo = async () => {
    try {
      const supabase = getRequiredSupabaseClient();
      const { error } = await supabase
        .from('store_settings')
        .update({ logo_url: null, logo_storage_path: null })
        .eq('singleton_key', true);
      if (error) throw error;
      showToast('Reverted to SSK Crown monogram', 'info');
      await onChanged();
    } catch (err) {
      showToast('Update failed', 'error', err instanceof Error ? err.message : 'Error');
    }
  };

  const colorFields: Array<{ key: keyof typeof DEFAULT_THEME; label: string }> = [
    { key: 'primary_color', label: 'Deep Burgundy Primary' },
    { key: 'primary_dark_color', label: 'Burgundy Dark Accent' },
    { key: 'gold_color', label: 'Metallic Gold' },
    { key: 'gold_light_color', label: 'Champagne Gold Light' },
    { key: 'cream_bg_color', label: 'Cream Background' },
    { key: 'surface_color', label: 'White Card Surface' },
    { key: 'text_dark_color', label: 'Primary Text Color' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-burgundy">Website Appearance</h2>
        <p className="text-xs text-espresso/75">
          Customize brand logo and live colour palette across the entire jewellery store.
        </p>
      </div>

      {/* Logo Card */}
      <div className="glass-luxury-card rounded-3xl p-6">
        <h3 className="font-display text-lg font-bold text-espresso">Store Logo</h3>
        <div className="mt-4 flex flex-wrap items-center gap-5">
          <BrandLogo
            logoUrl={settings?.logo_url}
            storeName={settings?.store_name || 'Sonu Swarn Kala Kendra'}
            size="lg"
          />
          <div className="flex flex-wrap gap-2.5">
            <label className="btn-golden-glass cursor-pointer px-5 py-2 text-xs">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadingLogo ? 'Uploading...' : 'Upload Custom Logo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                disabled={uploadingLogo}
                className="hidden"
                onChange={(e) => void handleLogoUpload(e.target.files?.[0])}
              />
            </label>
            {settings?.logo_url && (
              <button
                type="button"
                onClick={() => void handleClearLogo()}
                className="rounded-full border border-gold/50 bg-white px-4 py-2 text-xs font-semibold text-espresso hover:bg-cream"
              >
                Use Default SSK Monogram
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Colors Form */}
      <form onSubmit={handleSaveTheme} className="glass-luxury-card space-y-5 rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-espresso">Brand Colour Palette</h3>
          <button
            type="button"
            onClick={() => setForm(DEFAULT_THEME)}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-white px-3.5 py-1.5 text-xs font-semibold text-espresso hover:bg-cream"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Luxury Defaults
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {colorFields.map((field) => (
            <div
              key={field.key}
              className="flex items-center justify-between gap-3 rounded-2xl border border-gold/30 bg-white/80 p-3"
            >
              <div>
                <p className="text-xs font-semibold text-espresso">{field.label}</p>
                <p className="font-mono text-[11px] uppercase text-espresso/60">{form[field.key]}</p>
              </div>
              <input
                type="color"
                value={form[field.key]}
                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                aria-label={field.label}
                className="h-10 w-12 cursor-pointer rounded-lg border border-gold/40 bg-transparent p-0.5"
              />
            </div>
          ))}

          <div className="rounded-2xl border border-gold/30 bg-white/80 p-3">
            <div className="flex justify-between text-xs font-semibold text-espresso">
              <span>Glass Blur Opacity</span>
              <span>{form.glass_opacity}</span>
            </div>
            <input
              type="range"
              min="0.20"
              max="0.98"
              step="0.02"
              value={form.glass_opacity}
              onChange={(e) => setForm({ ...form, glass_opacity: e.target.value })}
              className="mt-2 w-full accent-burgundy"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-golden-glass px-7 py-2.5 text-sm">
            <Save className="h-4 w-4" />
            <span>{saving ? 'Applying...' : 'Save Theme'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
