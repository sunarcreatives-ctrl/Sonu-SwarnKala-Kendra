import React, { useState } from 'react';
import { Edit3, Eye, EyeOff, Plus, Trash2, Upload, X } from 'lucide-react';
import type { CategoryRecord } from '../../types/database';
import { getRequiredSupabaseClient } from '../../lib/supabase';
import { deleteWebsiteMedia, uploadWebsiteMedia } from '../../lib/storage';
import { slugify } from '../../lib/formatters';
import { useToast } from '../../contexts/ToastContext';
import { ImageWithFallback } from '../ImageWithFallback';
import { ConfirmDialog } from './ConfirmDialog';

interface AdminCategoriesTabProps {
  categories: CategoryRecord[];
  onChanged: () => Promise<void>;
}

interface CategoryFormState {
  id: string | null;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  storage_path: string | null;
  display_order: string;
  is_visible: boolean;
}

export function AdminCategoriesTab({ categories, onChanged }: AdminCategoriesTabProps) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState<CategoryFormState | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CategoryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const openCreate = () => {
    setEditing({
      id: null,
      name: '',
      slug: '',
      description: '',
      image_url: '',
      storage_path: null,
      display_order: String(categories.length + 1),
      is_visible: true,
    });
  };

  const openEdit = (cat: CategoryRecord) => {
    setEditing({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description ?? '',
      image_url: cat.image_url ?? '',
      storage_path: cat.storage_path,
      display_order: String(cat.display_order),
      is_visible: cat.is_visible,
    });
  };

  const handleUploadImage = async (file: File | undefined) => {
    if (!file || !editing) return;
    setUploading(true);
    try {
      const uploaded = await uploadWebsiteMedia(file, 'categories');
      setEditing((prev) =>
        prev
          ? { ...prev, image_url: uploaded.publicUrl, storage_path: uploaded.storagePath }
          : null,
      );
      showToast('Category image uploaded', 'success');
    } catch (err) {
      showToast(
        'Upload failed',
        'error',
        err instanceof Error ? err.message : 'Unable to upload category photo.',
      );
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
      const computedSlug = slugify(editing.slug || editing.name);
      if (!computedSlug) throw new Error('Valid category name or slug required.');

      const payload = {
        name: editing.name.trim(),
        slug: computedSlug,
        description: editing.description.trim() || null,
        image_url: editing.image_url.trim() || null,
        storage_path: editing.storage_path,
        display_order: Number(editing.display_order) || 0,
        is_visible: editing.is_visible,
      };

      if (editing.id) {
        const { error } = await supabase.from('categories').update(payload).eq('id', editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('categories').insert(payload);
        if (error) throw error;
      }

      showToast('Category saved', 'success');
      setEditing(null);
      await onChanged();
    } catch (err) {
      showToast(
        'Save failed',
        'error',
        err instanceof Error ? err.message : 'Could not save category.',
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (cat: CategoryRecord) => {
    try {
      const supabase = getRequiredSupabaseClient();
      const { error } = await supabase
        .from('categories')
        .update({ is_visible: !cat.is_visible })
        .eq('id', cat.id);
      if (error) throw error;
      showToast('Visibility updated', 'success');
      await onChanged();
    } catch (err) {
      showToast('Error', 'error', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const supabase = getRequiredSupabaseClient();
      const { error } = await supabase.from('categories').delete().eq('id', deleteTarget.id);
      if (error) throw error;
      if (deleteTarget.storage_path) {
        await deleteWebsiteMedia(deleteTarget.storage_path).catch(() => undefined);
      }
      showToast('Category deleted', 'success');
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
          <h2 className="font-display text-2xl font-bold text-burgundy">Category Management</h2>
          <p className="text-xs text-espresso/75">
            Organize jewellery collections, upload category thumbnails, reorder, or hide categories.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-golden-glass px-5 py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          <span>Add Category</span>
        </button>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="glass-luxury-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[2rem] p-6">
            <div className="mb-4 flex items-center justify-between border-b border-gold/30 pb-3">
              <h3 className="font-display text-xl font-bold text-burgundy">
                {editing.id ? 'Edit Category' : 'Add Category'}
              </h3>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-5 w-5 text-espresso/60" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-espresso">
                  Category Name *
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

              <div>
                <label className="mb-1 block text-xs font-semibold text-espresso">
                  Category Image
                </label>
                <div className="flex items-center gap-3">
                  <ImageWithFallback
                    src={editing.image_url}
                    alt={editing.name || 'Category'}
                    className="h-16 w-16 rounded-xl border border-gold/40 object-cover"
                  />
                  <label className="btn-golden-glass cursor-pointer px-4 py-2 text-xs">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      disabled={uploading}
                      className="hidden"
                      onChange={(e) => void handleUploadImage(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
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
                    checked={editing.is_visible}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, is_visible: e.target.checked } : null,
                      )
                    }
                    className="h-4 w-4 accent-burgundy"
                  />
                  Visible on Website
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
                  {saving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div key={cat.id} className="glass-luxury-card flex items-center gap-3.5 rounded-2xl p-4">
            <ImageWithFallback
              src={cat.image_url}
              alt={cat.name}
              className="h-16 w-16 shrink-0 rounded-xl border border-gold/35 object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-base font-bold text-espresso">{cat.name}</p>
              <p className="truncate text-[11px] font-mono text-espresso/60">/{cat.slug}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void toggleVisibility(cat)}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    cat.is_visible
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-stone-200 text-stone-700'
                  }`}
                >
                  {cat.is_visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  {cat.is_visible ? 'Visible' : 'Hidden'}
                </button>
                <span className="text-[10px] text-espresso/60">Order: {cat.display_order}</span>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => openEdit(cat)}
                className="rounded-full border border-gold/40 bg-white p-1.5 text-espresso hover:text-burgundy"
                aria-label={`Edit ${cat.name}`}
              >
                <Edit3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(cat)}
                className="rounded-full border border-red-200 bg-white p-1.5 text-red-700 hover:bg-red-50"
                aria-label={`Delete ${cat.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category?"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Products in this category will remain published but become uncategorized.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
