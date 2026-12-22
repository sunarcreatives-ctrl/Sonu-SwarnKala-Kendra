import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { MetalRateRecord, MetalRecord } from '../../types/database';
import { getRequiredSupabaseClient } from '../../lib/supabase';
import { deleteWebsiteMedia, uploadWebsiteMedia } from '../../lib/storage';
import { formatCurrency, formatDateShort } from '../../lib/formatters';
import { useToast } from '../../contexts/ToastContext';
import { ImageWithFallback } from '../ImageWithFallback';
import { ConfirmDialog } from './ConfirmDialog';

interface AdminMetalRatesTabProps {
  rates: MetalRateRecord[];
  metals: MetalRecord[];
  currencySymbol: string;
  onChanged: () => Promise<void>;
}

interface RateFormState {
  id: string | null;
  metal_id: string;
  label: string;
  purity: string;
  price: string;
  weight_label: string;
  icon_url: string;
  icon_storage_path: string | null;
  display_order: string;
  is_enabled: boolean;
}

export function AdminMetalRatesTab({
  rates,
  metals,
  currencySymbol,
  onChanged,
}: AdminMetalRatesTabProps) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState<RateFormState | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MetalRateRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing({
      id: null,
      metal_id: metals[0]?.id ?? '',
      label: '',
      purity: '',
      price: '',
      weight_label: '10 Gram',
      icon_url: '/images/rate-gold-bars.svg',
      icon_storage_path: null,
      display_order: String(rates.length + 1),
      is_enabled: true,
    });
  };

  const openEdit = (rate: MetalRateRecord) => {
    setEditing({
      id: rate.id,
      metal_id: rate.metal_id ?? '',
      label: rate.label,
      purity: rate.purity ?? '',
      price: String(rate.price),
      weight_label: rate.weight_label,
      icon_url: rate.icon_url ?? '/images/rate-gold-bars.svg',
      icon_storage_path: rate.icon_storage_path,
      display_order: String(rate.display_order),
      is_enabled: rate.is_enabled,
    });
  };

  const handleUploadIcon = async (file: File | undefined) => {
    if (!file || !editing) return;
    setUploading(true);
    try {
      const uploaded = await uploadWebsiteMedia(file, 'metals');
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              icon_url: uploaded.publicUrl,
              icon_storage_path: uploaded.storagePath,
            }
          : null,
      );
      showToast('Metal icon uploaded', 'success');
    } catch (err) {
      showToast('Upload failed', 'error', err instanceof Error ? err.message : 'Upload error.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const supabase = getRequiredSupabaseClient();
      const numericPrice = Number(editing.price);
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        throw new Error('Please enter a valid non-negative rate price.');
      }

      const payload = {
        metal_id: editing.metal_id || null,
        label: editing.label.trim(),
        purity: editing.purity.trim() || null,
        price: numericPrice,
        weight_label: editing.weight_label.trim() || '10 Gram',
        icon_url: editing.icon_url.trim() || null,
        icon_storage_path: editing.icon_storage_path,
        display_order: Number(editing.display_order) || 0,
        is_enabled: editing.is_enabled,
        rate_updated_at: new Date().toISOString(),
      };

      if (editing.id) {
        const { error } = await supabase.from('metal_rates').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('metal_rates').insert(payload);
        if (error) throw error;
      }

      showToast('Metal rate saved', 'success');
      setEditing(null);
      await onChanged();
    } catch (err) {
      showToast('Save failed', 'error', err instanceof Error ? err.message : 'Save error.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickUpdateOrder = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= rates.length) return;
    const current = rates[index];
    const swap = rates[targetIndex];
    try {
      const supabase = getRequiredSupabaseClient();
      await Promise.all([
        supabase
          .from('metal_rates')
          .update({ display_order: swap.display_order })
          .eq('id', current.id),
        supabase
          .from('metal_rates')
          .update({ display_order: current.display_order })
          .eq('id', swap.id),
      ]);
      await onChanged();
    } catch (err) {
      showToast('Reorder failed', 'error', err instanceof Error ? err.message : 'Error');
    }
  };

  const toggleEnabled = async (rate: MetalRateRecord) => {
    try {
      const supabase = getRequiredSupabaseClient();
      const { error } = await supabase
        .from('metal_rates')
        .update({ is_enabled: !rate.is_enabled })
        .eq('id', rate.id);
      if (error) throw error;
      showToast('Visibility updated', 'success');
      await onChanged();
    } catch (err) {
      showToast('Update failed', 'error', err instanceof Error ? err.message : 'Error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const supabase = getRequiredSupabaseClient();
      const { error } = await supabase.from('metal_rates').delete().eq('id', deleteTarget.id);
      if (error) throw error;
      if (deleteTarget.icon_storage_path) {
        await deleteWebsiteMedia(deleteTarget.icon_storage_path).catch(() => undefined);
      }
      showToast('Rate card deleted', 'success');
      setDeleteTarget(null);
      await onChanged();
    } catch (err) {
      showToast('Delete failed', 'error', err instanceof Error ? err.message : 'Delete error.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-burgundy">Metal Rate Management</h2>
          <p className="text-xs text-espresso/75">
            Manually maintain store metal rates, weights, icons, display order, and visibility.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-golden-glass px-5 py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          <span>Add Rate Card</span>
        </button>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="glass-luxury-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] p-6">
            <div className="mb-4 flex items-center justify-between border-b border-gold/30 pb-3">
              <h3 className="font-display text-xl font-bold text-burgundy">
                {editing.id ? 'Edit Metal Rate' : 'Add Metal Rate'}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5 text-espresso/60" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Display Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.label}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, label: e.target.value } : null))
                    }
                    placeholder="e.g. 22K Gold"
                    className="luxury-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Linked Metal Type
                  </label>
                  <select
                    value={editing.metal_id}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, metal_id: e.target.value } : null))
                    }
                    className="luxury-input"
                  >
                    <option value="">Other / Custom</option>
                    {metals.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Price ({currencySymbol}) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={editing.price}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, price: e.target.value } : null))
                    }
                    className="luxury-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Weight Unit *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.weight_label}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, weight_label: e.target.value } : null,
                      )
                    }
                    placeholder="e.g. 10 Gram"
                    className="luxury-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Purity Tag
                  </label>
                  <input
                    type="text"
                    value={editing.purity}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, purity: e.target.value } : null))
                    }
                    placeholder="e.g. 916 Hallmark"
                    className="luxury-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={editing.display_order}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, display_order: e.target.value } : null,
                      )
                    }
                    className="luxury-input"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-espresso">Card Icon</label>
                <div className="flex flex-wrap items-center gap-3">
                  <ImageWithFallback
                    src={editing.icon_url}
                    fallbackSrc="/images/rate-gold-bars.svg"
                    alt="Metal icon"
                    className="h-14 w-16 rounded-xl border border-gold/40 bg-white object-contain p-1"
                  />
                  <label className="btn-golden-glass cursor-pointer px-4 py-2 text-xs">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Upload Icon'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/svg+xml"
                      disabled={uploading}
                      className="hidden"
                      onChange={(e) => void handleUploadIcon(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-espresso">
                <input
                  type="checkbox"
                  checked={editing.is_enabled}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, is_enabled: e.target.checked } : null))
                  }
                  className="h-4 w-4 accent-burgundy"
                />
                Show this rate card on public website
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-full border border-gold/50 bg-white px-5 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-golden-glass px-6 py-2 text-xs">
                  {saving ? 'Saving...' : 'Save Rate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {rates.map((rate, index) => (
          <div
            key={rate.id}
            className="glass-luxury-card flex items-center justify-between gap-3 rounded-2xl p-4"
          >
            <div className="flex items-center gap-3.5">
              <ImageWithFallback
                src={rate.icon_url}
                fallbackSrc="/images/rate-gold-bars.svg"
                alt={rate.label}
                className="h-14 w-16 shrink-0 rounded-xl border border-gold/30 bg-white object-contain p-1.5"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-base font-bold text-espresso">{rate.label}</h3>
                  {rate.purity && (
                    <span className="rounded-full bg-burgundy/10 px-2 py-0.5 text-[10px] font-semibold text-burgundy">
                      {rate.purity}
                    </span>
                  )}
                </div>
                <p className="font-display text-xl font-bold text-burgundy">
                  {formatCurrency(rate.price, currencySymbol)}{' '}
                  <span className="font-sans text-xs font-normal text-espresso/70">
                    / {rate.weight_label}
                  </span>
                </p>
                <p className="text-[11px] text-espresso/60">
                  Updated {formatDateShort(rate.rate_updated_at)}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => void handleQuickUpdateOrder(index, -1)}
                  aria-label="Move up"
                  className="rounded-full border border-gold/35 bg-white p-1.5 text-espresso disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === rates.length - 1}
                  onClick={() => void handleQuickUpdateOrder(index, 1)}
                  aria-label="Move down"
                  className="rounded-full border border-gold/35 bg-white p-1.5 text-espresso disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(rate)}
                  aria-label={`Edit ${rate.label}`}
                  className="rounded-full border border-gold/40 bg-white p-1.5 text-espresso hover:text-burgundy"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(rate)}
                  aria-label={`Delete ${rate.label}`}
                  className="rounded-full border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => void toggleEnabled(rate)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  rate.is_enabled
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-stone-200 text-stone-700'
                }`}
              >
                {rate.is_enabled ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                {rate.is_enabled ? 'Shown' : 'Hidden'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Metal Rate?"
        message={`Are you sure you want to remove "${deleteTarget?.label}" from the rate display?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
