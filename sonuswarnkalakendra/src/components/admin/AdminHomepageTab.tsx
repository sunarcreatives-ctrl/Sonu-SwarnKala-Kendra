import React, { useState } from 'react';
import { Eye, EyeOff, Save, Upload } from 'lucide-react';
import type { HomepageSectionRecord, WhyChoosePillar } from '../../types/database';
import { getRequiredSupabaseClient } from '../../lib/supabase';
import { uploadWebsiteMedia } from '../../lib/storage';
import { useToast } from '../../contexts/ToastContext';
import { ImageWithFallback } from '../ImageWithFallback';

interface AdminHomepageTabProps {
  sections: HomepageSectionRecord[];
  onChanged: () => Promise<void>;
}

export function AdminHomepageTab({ sections, onChanged }: AdminHomepageTabProps) {
  const { showToast } = useToast();
  const [selectedKey, setSelectedKey] = useState<string>(sections[0]?.section_key || 'hero');
  const current = sections.find((s) => s.section_key === selectedKey) ?? sections[0] ?? null;

  const [draft, setDraft] = useState<HomepageSectionRecord | null>(current);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectSection = (key: string) => {
    setSelectedKey(key);
    const found = sections.find((s) => s.section_key === key) ?? null;
    setDraft(found ? { ...found, metadata: { ...(found.metadata || {}) } } : null);
  };

  // Sync draft if sections load later
  React.useEffect(() => {
    const found = sections.find((s) => s.section_key === selectedKey) ?? sections[0] ?? null;
    if (found) {
      setDraft({ ...found, metadata: { ...(found.metadata || {}) } });
    }
  }, [sections, selectedKey]);

  const handleImageUpload = async (file: File | undefined) => {
    if (!file || !draft) return;
    setUploading(true);
    try {
      const folder = draft.section_key === 'hero' ? 'hero' : 'general';
      const uploaded = await uploadWebsiteMedia(file, folder);
      setDraft({
        ...draft,
        image_url: uploaded.publicUrl,
        image_storage_path: uploaded.storagePath,
      });
      showToast('Banner image uploaded', 'success', 'Click Save Section to publish.');
    } catch (err) {
      showToast('Upload failed', 'error', err instanceof Error ? err.message : 'Upload error.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    try {
      const supabase = getRequiredSupabaseClient();
      const { error } = await supabase
        .from('homepage_sections')
        .update({
          title: draft.title.trim(),
          subtitle: draft.subtitle?.trim() || null,
          body: draft.body?.trim() || null,
          cta_primary_label: draft.cta_primary_label?.trim() || null,
          cta_primary_url: draft.cta_primary_url?.trim() || null,
          cta_secondary_label: draft.cta_secondary_label?.trim() || null,
          cta_secondary_url: draft.cta_secondary_url?.trim() || null,
          image_url: draft.image_url?.trim() || null,
          image_storage_path: draft.image_storage_path,
          metadata: draft.metadata ?? {},
          is_visible: draft.is_visible,
        })
        .eq('id', draft.id);

      if (error) throw error;
      showToast('Homepage section saved', 'success');
      await onChanged();
    } catch (err) {
      showToast('Save failed', 'error', err instanceof Error ? err.message : 'Save error.');
    } finally {
      setSaving(false);
    }
  };

  const pillars: WhyChoosePillar[] = Array.isArray(draft?.metadata?.pillars)
    ? (draft.metadata.pillars as WhyChoosePillar[])
    : [];

  const updatePillar = (idx: number, field: keyof WhyChoosePillar, value: string) => {
    if (!draft) return;
    const next = [...pillars];
    next[idx] = { ...next[idx], [field]: value };
    setDraft({
      ...draft,
      metadata: { ...draft.metadata, pillars: next },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-burgundy">Homepage Management</h2>
        <p className="text-xs text-espresso/75">
          Edit Hero Banner headlines &amp; photography, About Our Shop, Why Choose Us pillars, and
          Location section.
        </p>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {sections.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => selectSection(sec.section_key)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
              draft?.section_key === sec.section_key
                ? 'btn-burgundy-glass'
                : 'glass-gold-pill text-espresso hover:text-burgundy'
            }`}
          >
            {sec.section_key.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {!draft ? (
        <div className="glass-luxury-card rounded-3xl p-8 text-center text-sm text-espresso/70">
          No homepage sections found. Apply database seed migration first.
        </div>
      ) : (
        <form onSubmit={handleSave} className="glass-luxury-card space-y-5 rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/30 pb-3">
            <h3 className="font-display text-lg font-bold capitalize text-espresso">
              Editing: {draft.section_key.replace(/_/g, ' ')}
            </h3>
            <button
              type="button"
              onClick={() => setDraft({ ...draft, is_visible: !draft.is_visible })}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                draft.is_visible
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-stone-200 text-stone-700'
              }`}
            >
              {draft.is_visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {draft.is_visible ? 'Visible on Homepage' : 'Hidden'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-espresso">Title *</label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="luxury-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-espresso">Subtitle</label>
              <input
                type="text"
                value={draft.subtitle ?? ''}
                onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                className="luxury-input"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-espresso">
                Body Copy / Description
              </label>
              <textarea
                rows={3}
                value={draft.body ?? ''}
                onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                className="luxury-input"
              />
            </div>

            {(draft.section_key === 'hero' || draft.section_key === 'about') && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Primary Button Label
                  </label>
                  <input
                    type="text"
                    value={draft.cta_primary_label ?? ''}
                    onChange={(e) => setDraft({ ...draft, cta_primary_label: e.target.value })}
                    className="luxury-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Primary Button URL
                  </label>
                  <input
                    type="text"
                    value={draft.cta_primary_url ?? ''}
                    onChange={(e) => setDraft({ ...draft, cta_primary_url: e.target.value })}
                    className="luxury-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Secondary Button Label
                  </label>
                  <input
                    type="text"
                    value={draft.cta_secondary_label ?? ''}
                    onChange={(e) => setDraft({ ...draft, cta_secondary_label: e.target.value })}
                    className="luxury-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Secondary Button URL
                  </label>
                  <input
                    type="text"
                    value={draft.cta_secondary_url ?? ''}
                    onChange={(e) => setDraft({ ...draft, cta_secondary_url: e.target.value })}
                    className="luxury-input"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Section Banner Photo
                  </label>
                  <div className="flex flex-wrap items-center gap-4">
                    <ImageWithFallback
                      src={draft.image_url}
                      fallbackSrc="/images/hero-bridal.webp"
                      alt={draft.title}
                      className="h-24 w-40 rounded-2xl border border-gold/40 object-cover"
                    />
                    <label className="btn-golden-glass cursor-pointer px-4 py-2 text-xs">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploading ? 'Uploading...' : 'Upload New Banner'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        disabled={uploading}
                        className="hidden"
                        onChange={(e) => void handleImageUpload(e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
              </>
            )}

            {draft.section_key === 'about' && (
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-espresso">
                  Showroom Highlights (One per line)
                </label>
                <textarea
                  rows={4}
                  value={
                    Array.isArray(draft.metadata?.highlights)
                      ? (draft.metadata.highlights as string[]).join('\n')
                      : ''
                  }
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      metadata: {
                        ...draft.metadata,
                        highlights: e.target.value
                          .split('\n')
                          .map((line) => line.trim())
                          .filter(Boolean),
                      },
                    })
                  }
                  className="luxury-input"
                />
              </div>
            )}

            {draft.section_key === 'why_choose_us' && pillars.length > 0 && (
              <div className="space-y-3 sm:col-span-2">
                <p className="text-xs font-bold uppercase tracking-wider text-burgundy">
                  Trust Pillars
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {pillars.map((pillar, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-2xl border border-gold/30 bg-white/80 p-3"
                    >
                      <input
                        type="text"
                        value={pillar.title}
                        onChange={(e) => updatePillar(idx, 'title', e.target.value)}
                        placeholder="Pillar Title"
                        className="luxury-input py-1.5 text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={pillar.subtitle}
                        onChange={(e) => updatePillar(idx, 'subtitle', e.target.value)}
                        placeholder="Pillar Subtitle"
                        className="luxury-input py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-golden-glass px-7 py-2.5 text-sm">
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Section'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
