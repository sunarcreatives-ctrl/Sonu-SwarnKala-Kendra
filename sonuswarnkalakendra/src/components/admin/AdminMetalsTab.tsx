import React, { useState } from 'react';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import type { MetalRecord } from '../../types/database';
import { getRequiredSupabaseClient } from '../../lib/supabase';
import { slugify } from '../../lib/formatters';
import { useToast } from '../../contexts/ToastContext';
import { ConfirmDialog } from './ConfirmDialog';

interface AdminMetalsTabProps {
  metals: MetalRecord[];
  onChanged: () => Promise<void>;
}

interface MetalFormState {
  id: string | null;
  name: string;
  slug: string;
  default_purity: string;
  description: string;
  display_order: string;
  is_active: boolean;
}

export function AdminMetalsTab({ metals, onChanged }: AdminMetalsTabProps) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState<MetalFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MetalRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing({
      id: null,
      name: '',
      slug: '',
      default_purity: '',
      description: '',
      display_order: String(metals.length + 1),
      is_active: true,
    });
  };

  const openEdit = (metal: MetalRecord) => {
    setEditing({
      id: metal.id,
      name: metal.name,
      slug: metal.slug,
      default_purity: metal.default_purity ?? '',
      description: metal.description ?? '',
      display_order: String(metal.display_order),
      is_active: metal.is_active,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const supabase = getRequiredSupabaseClient();
      const computedSlug = slugify(editing.slug || editing.name);
      if (!computedSlug) throw new Error('Valid metal name required.');

      const payload = {
        name: editing.name.trim(),
        slug: computedSlug,
        default_purity: editing.default_purity.trim() || null,
        description: editing.description.trim() || null,
        display_order: Number(editing.display_order) || 0,
        is_active: editing.is_active,
      };

      if (editing.id) {
        const { error } = await supabase.from('metals').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('metals').insert(payload);
        if (error) throw error;
      }

      showToast('Metal type saved', 'success');
      setEditing(null);
      await onChanged();
    } catch (err) {
      showToast('Save failed', 'error', err instanceof Error ? err.message : 'Save error.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const supabase = getRequiredSupabaseClient();
      const { error } = await supabase.from('metals').delete().eq('id', deleteTarget.id);
      if (error) throw error;
      showToast('Metal deleted', 'success');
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
          <h2 className="font-display text-2xl font-bold text-burgundy">Metal Management</h2>
          <p className="text-xs text-espresso/75">
            Define unlimited metal types (Gold, Silver, Platinum, Rose Gold, Diamond, Kundan) for
            products and rate cards.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-golden-glass px-5 py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          <span>Add Metal Type</span>
        </button>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="glass-luxury-card w-full max-w-md rounded-[2rem] p-6">
            <div className="mb-4 flex items-center justify-between border-b border-gold/30 pb-3">
              <h3 className="font-display text-xl font-bold text-burgundy">
                {editing.id ? 'Edit Metal Type' : 'Add Metal Type'}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5 text-espresso/60" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-espresso">
                  Metal Name *
                </label>
                <input
                  type="text"
                  required
                  value={editing.name}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev
                        ? {
                            ...prev,
                            name: e.target.value,
                            slug: prev.id ? prev.slug : slugify(e.target.value),
                          }
                        : null,
                    )
                  }
                  placeholder="e.g. Rose Gold"
                  className="luxury-input"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-espresso">Slug *</label>
                <input
                  type="text"
                  required
                  value={editing.slug}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, slug: slugify(e.target.value) } : null))
                  }
                  className="luxury-input font-mono text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-espresso">
                  Default Purity
                </label>
                <input
                  type="text"
                  value={editing.default_purity}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, default_purity: e.target.value } : null,
                    )
                  }
                  placeholder="e.g. 18K (750)"
                  className="luxury-input"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-espresso">Description</label>
                <textarea
                  rows={2}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, description: e.target.value } : null))
                  }
                  className="luxury-input"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-espresso">Order</label>
                  <input
                    type="number"
                    value={editing.display_order}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, display_order: e.target.value } : null,
                      )
                    }
                    className="luxury-input w-20 py-1.5"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs font-semibold text-espresso">
                  <input
                    type="checkbox"
                    checked={editing.is_active}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, is_active: e.target.checked } : null,
                      )
                    }
                    className="h-4 w-4 accent-burgundy"
                  />
                  Active
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-full border border-gold/50 bg-white px-5 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-golden-glass px-6 py-2 text-xs">
                  {saving ? 'Saving...' : 'Save Metal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metals.map((metal) => (
          <div key={metal.id} className="glass-luxury-card flex items-start justify-between gap-3 rounded-2xl p-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-lg font-bold text-espresso">{metal.name}</h3>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    metal.is_active
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-stone-200 text-stone-700'
                  }`}
                >
                  {metal.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              {metal.default_purity && (
                <p className="mt-0.5 text-xs font-semibold text-burgundy">
                  Default Purity: {metal.default_purity}
                </p>
              )}
              {metal.description && (
                <p className="mt-1 text-xs text-espresso/70">{metal.description}</p>
              )}
            </div>

            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => openEdit(metal)}
                className="rounded-full border border-gold/40 bg-white p-1.5 text-espresso hover:text-burgundy"
                aria-label={`Edit ${metal.name}`}
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(metal)}
                className="rounded-full border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50"
                aria-label={`Delete ${metal.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Metal Type?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Existing products using this metal keep their text label.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
