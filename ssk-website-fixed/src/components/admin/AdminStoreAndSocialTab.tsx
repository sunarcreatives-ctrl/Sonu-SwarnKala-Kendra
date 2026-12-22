import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import type { StoreSettingsRecord } from '../../types/database';
import { getRequiredSupabaseClient } from '../../lib/supabase';
import { useToast } from '../../contexts/ToastContext';

interface AdminStoreAndSocialTabProps {
  mode: 'store' | 'social';
  settings: StoreSettingsRecord | null;
  onChanged: () => Promise<void>;
}

export function AdminStoreAndSocialTab({
  mode,
  settings,
  onChanged,
}: AdminStoreAndSocialTabProps) {
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    store_name: settings?.store_name || 'Sonu Swarn Kala Kendra',
    tagline: settings?.tagline || 'Tradition • Elegance • Trust',
    since_text: settings?.since_text || 'A Symbol of Trust Since 1990',
    phone_number: settings?.phone_number || '+91 98765 43210',
    whatsapp_number: settings?.whatsapp_number || '919876543210',
    email: settings?.email || 'contact@sonuswarnkalakendra.com',
    address_line: settings?.address_line || 'Okdenganj Chauraha, Town Hall Road',
    city: settings?.city || 'Ballia',
    state: settings?.state || 'Uttar Pradesh',
    pincode: settings?.pincode || '277001',
    country: settings?.country || 'India',
    google_maps_url: settings?.google_maps_url || '',
    google_maps_embed_url: settings?.google_maps_embed_url || '',
    opening_hours: settings?.opening_hours || 'Mon – Sun: 10:30 AM – 8:30 PM',
    currency_symbol: settings?.currency_symbol || '₹',
    production_site_url: settings?.production_site_url || '',
    footer_copyright:
      settings?.footer_copyright || '© 2026 Sonu Swarn Kala Kendra. All Rights Reserved.',
    facebook_url: settings?.facebook_url || '',
    instagram_url: settings?.instagram_url || '',
    youtube_url: settings?.youtube_url || '',
    twitter_url: settings?.twitter_url || '',
    whatsapp_channel_url: settings?.whatsapp_channel_url || '',
  });

  useEffect(() => {
    if (!settings) return;
    setForm({
      store_name: settings.store_name,
      tagline: settings.tagline,
      since_text: settings.since_text,
      phone_number: settings.phone_number,
      whatsapp_number: settings.whatsapp_number,
      email: settings.email,
      address_line: settings.address_line,
      city: settings.city,
      state: settings.state,
      pincode: settings.pincode,
      country: settings.country,
      google_maps_url: settings.google_maps_url,
      google_maps_embed_url: settings.google_maps_embed_url ?? '',
      opening_hours: settings.opening_hours,
      currency_symbol: settings.currency_symbol,
      production_site_url: settings.production_site_url ?? '',
      footer_copyright: settings.footer_copyright,
      facebook_url: settings.facebook_url ?? '',
      instagram_url: settings.instagram_url ?? '',
      youtube_url: settings.youtube_url ?? '',
      twitter_url: settings.twitter_url ?? '',
      whatsapp_channel_url: settings.whatsapp_channel_url ?? '',
    });
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = getRequiredSupabaseClient();
      const payload = {
        singleton_key: true,
        store_name: form.store_name.trim(),
        tagline: form.tagline.trim(),
        since_text: form.since_text.trim(),
        phone_number: form.phone_number.trim(),
        whatsapp_number: form.whatsapp_number.trim(),
        email: form.email.trim(),
        address_line: form.address_line.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        country: form.country.trim(),
        google_maps_url: form.google_maps_url.trim(),
        google_maps_embed_url: form.google_maps_embed_url.trim() || null,
        opening_hours: form.opening_hours.trim(),
        currency_symbol: form.currency_symbol.trim() || '₹',
        production_site_url: form.production_site_url.trim() || null,
        footer_copyright: form.footer_copyright.trim(),
        facebook_url: form.facebook_url.trim() || null,
        instagram_url: form.instagram_url.trim() || null,
        youtube_url: form.youtube_url.trim() || null,
        twitter_url: form.twitter_url.trim() || null,
        whatsapp_channel_url: form.whatsapp_channel_url.trim() || null,
      };

      const { error } = await supabase
        .from('store_settings')
        .upsert(payload, { onConflict: 'singleton_key' });
      if (error) throw error;

      showToast(
        mode === 'social' ? 'Social links updated' : 'Store information updated',
        'success',
      );
      await onChanged();
    } catch (err) {
      showToast('Save failed', 'error', err instanceof Error ? err.message : 'Save error.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-burgundy">
          {mode === 'social' ? 'Social Media Management' : 'Store Information'}
        </h2>
        <p className="text-xs text-espresso/75">
          {mode === 'social'
            ? 'Configure official social media links displayed in the website footer.'
            : 'Update showroom contact numbers, WhatsApp enquiry number, Ballia address, and domain settings.'}
        </p>
      </div>

      {mode === 'store' ? (
        <div className="glass-luxury-card grid grid-cols-1 gap-4 rounded-3xl p-6 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">Store Name *</label>
            <input
              type="text"
              required
              value={form.store_name}
              onChange={(e) => setForm({ ...form, store_name: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">
              Phone Number (for Call Now) *
            </label>
            <input
              type="text"
              required
              value={form.phone_number}
              onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">
              WhatsApp Number (with country code, e.g. 919876543210) *
            </label>
            <input
              type="text"
              required
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">
              Opening Hours
            </label>
            <input
              type="text"
              value={form.opening_hours}
              onChange={(e) => setForm({ ...form, opening_hours: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-espresso">
              Street / Landmark Address *
            </label>
            <input
              type="text"
              required
              value={form.address_line}
              onChange={(e) => setForm({ ...form, address_line: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">City *</label>
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">State *</label>
            <input
              type="text"
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">PIN Code</label>
            <input
              type="text"
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">Country</label>
            <input
              type="text"
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-espresso">
              Google Maps Directions URL
            </label>
            <input
              type="url"
              value={form.google_maps_url}
              onChange={(e) => setForm({ ...form, google_maps_url: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-espresso">
              Google Maps Embed URL (Optional iframe src)
            </label>
            <input
              type="url"
              value={form.google_maps_embed_url}
              onChange={(e) => setForm({ ...form, google_maps_embed_url: e.target.value })}
              placeholder="https://www.google.com/maps/embed?..."
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">
              Production Website URL (for WhatsApp Product Links)
            </label>
            <input
              type="url"
              value={form.production_site_url}
              onChange={(e) => setForm({ ...form, production_site_url: e.target.value })}
              placeholder="https://sonuswarnkalakendra.com"
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">
              Currency Symbol
            </label>
            <input
              type="text"
              value={form.currency_symbol}
              onChange={(e) => setForm({ ...form, currency_symbol: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">
              Heritage / Trust Line
            </label>
            <input
              type="text"
              value={form.since_text}
              onChange={(e) => setForm({ ...form, since_text: e.target.value })}
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">
              Footer Copyright Text
            </label>
            <input
              type="text"
              value={form.footer_copyright}
              onChange={(e) => setForm({ ...form, footer_copyright: e.target.value })}
              className="luxury-input"
            />
          </div>
        </div>
      ) : (
        <div className="glass-luxury-card grid grid-cols-1 gap-4 rounded-3xl p-6 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">Facebook URL</label>
            <input
              type="url"
              value={form.facebook_url}
              onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
              placeholder="https://facebook.com/..."
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">Instagram URL</label>
            <input
              type="url"
              value={form.instagram_url}
              onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
              placeholder="https://instagram.com/..."
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">YouTube URL</label>
            <input
              type="url"
              value={form.youtube_url}
              onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
              placeholder="https://youtube.com/..."
              className="luxury-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-espresso">
              WhatsApp Channel / Community URL
            </label>
            <input
              type="url"
              value={form.whatsapp_channel_url}
              onChange={(e) => setForm({ ...form, whatsapp_channel_url: e.target.value })}
              placeholder="https://whatsapp.com/channel/..."
              className="luxury-input"
            />
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-golden-glass px-7 py-2.5 text-sm">
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>
    </form>
  );
}
