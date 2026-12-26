import React, { useMemo, useState } from 'react';
import {
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  CategoryRecord,
  MetalRecord,
  ProductAvailability,
  ProductImageRecord,
  ProductRecord,
} from '../../types/database';
import { getRequiredSupabaseClient } from '../../lib/supabase';
import { deleteWebsiteMedia, uploadWebsiteMedia } from '../../lib/storage';
import { formatAvailabilityLabel, formatCurrency, slugify } from '../../lib/formatters';
import { useToast } from '../../contexts/ToastContext';
import { ImageWithFallback } from '../ImageWithFallback';
import { ConfirmDialog } from './ConfirmDialog';

interface AdminProductsTabProps {
  products: ProductRecord[];
  categories: CategoryRecord[];
  metals: MetalRecord[];
  currencySymbol: string;
  onChanged: () => Promise<void>;
}

interface ProductFormState {
  id: string | null;
  name: string;
  slug: string;
  sku: string;
  description: string;
  category_id: string;
  metal_id: string;
  metal_type: string;
  collection_type: 'ladies' | 'gents' | 'unisex';
  purity: string;
  weight_grams: string;
  weight_display: string;
  selling_price: string;
  original_price: string;
  availability: ProductAvailability;
  is_featured: boolean;
  is_published: boolean;
  display_order: string;
}

const EMPTY_FORM: ProductFormState = {
  id: null,
  name: '',
  slug: '',
  sku: '',
  description: '',
  category_id: '',
  metal_id: '',
  metal_type: 'Gold',
  collection_type: 'ladies',
  purity: '22K (916)',
  weight_grams: '',
  weight_display: '',
  selling_price: '',
  original_price: '',
  availability: 'in_stock',
  is_featured: false,
  is_published: true,
  display_order: '0',
};

export function AdminProductsTab({
  products,
  categories,
  metals,
  currencySymbol,
  onChanged,
}: AdminProductsTabProps) {
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<ProductFormState | null>(null);
  const [editingImages, setEditingImages] = useState<ProductImageRecord[]>([]);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProductRecord | null>(null);
  const [selectedProductIds, setSelectedProductIds] = useState<Set<string>>(() => new Set());
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.name} ${p.sku ?? ''} ${p.metal_type} ${p.category?.name ?? ''}`
        .toLowerCase()
        .includes(q),
    );
  }, [products, search]);

  const allFilteredSelected = filtered.length > 0 && filtered.every((product) => selectedProductIds.has(product.id));

  const toggleProductSelection = (productId: string) => {
    setSelectedProductIds((current) => {
      const next = new Set(current);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
  };

  const toggleFilteredSelection = () => {
    setSelectedProductIds((current) => {
      const next = new Set(current);
      if (allFilteredSelected) filtered.forEach((product) => next.delete(product.id));
      else filtered.forEach((product) => next.add(product.id));
      return next;
    });
  };

  const openCreate = () => {
    setEditing({
      ...EMPTY_FORM,
      category_id: categories[0]?.id ?? '',
      metal_id: metals[0]?.id ?? '',
      metal_type: metals[0]?.name ?? 'Gold',
      purity: metals[0]?.default_purity ?? '22K (916)',
    });
    setEditingImages([]);
    setPendingFiles([]);
  };

  const openEdit = (product: ProductRecord) => {
    setEditing({
      id: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku ?? '',
      description: product.description ?? '',
      category_id: product.category_id ?? '',
      metal_id: product.metal_id ?? '',
      metal_type: product.metal_type,
      collection_type: product.collection_type ?? 'unisex',
      purity: product.purity ?? '',
      weight_grams: product.weight_grams !== null ? String(product.weight_grams) : '',
      weight_display: product.weight_display ?? '',
      selling_price: product.selling_price !== null ? String(product.selling_price) : '',
      original_price: product.original_price !== null ? String(product.original_price) : '',
      availability: product.availability,
      is_featured: product.is_featured,
      is_published: product.is_published,
      display_order: String(product.display_order),
    });
    setEditingImages(
      [...(product.product_images ?? [])].sort((a, b) => a.display_order - b.display_order),
    );
    setPendingFiles([]);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);

    try {
      const supabase = getRequiredSupabaseClient();
      const computedSlug = slugify(editing.slug || editing.name);
      if (!computedSlug) {
        throw new Error('Please enter a valid product name or URL slug.');
      }

      const payload = {
        name: editing.name.trim(),
        slug: computedSlug,
        sku: editing.sku.trim() || null,
        description: editing.description.trim() || null,
        category_id: editing.category_id || null,
        metal_id: editing.metal_id || null,
        metal_type: editing.metal_type.trim() || 'Gold',
        collection_type: editing.collection_type,
        purity: editing.purity.trim() || null,
        weight_grams: editing.weight_grams ? Number(editing.weight_grams) : null,
        weight_display: editing.weight_display.trim() || null,
        selling_price: editing.selling_price ? Number(editing.selling_price) : null,
        original_price: editing.original_price ? Number(editing.original_price) : null,
        availability: editing.availability,
        is_featured: editing.is_featured,
        is_published: editing.is_published,
        display_order: Number(editing.display_order) || 0,
      };

      let productId = editing.id;

      if (productId) {
        const { error } = await supabase.from('products').update(payload).eq('id', productId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert(payload)
          .select('id')
          .single();
        if (error) throw error;
        productId = data.id;
      }

      // Upload any queued product images
      if (productId && pendingFiles.length > 0) {
        const hasPrimaryAlready = editingImages.some((img) => img.is_primary);
        for (let idx = 0; idx < pendingFiles.length; idx++) {
          const file = pendingFiles[idx];
          const uploaded = await uploadWebsiteMedia(file, 'products');
          const { error: imgErr } = await supabase.from('product_images').insert({
            product_id: productId,
            image_url: uploaded.publicUrl,
            storage_path: uploaded.storagePath,
            alt_text: payload.name,
            is_primary: !hasPrimaryAlready && idx === 0,
            display_order: editingImages.length + idx + 1,
          });
          if (imgErr) throw imgErr;
        }
      }

      showToast('Product saved', 'success', `${payload.name} updated in Supabase.`);
      setEditing(null);
      setPendingFiles([]);
      await onChanged();
    } catch (err) {
      showToast(
        'Save failed',
        'error',
        err instanceof Error ? err.message : 'Unable to save product.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUploadImmediateImage = async (files: FileList | null) => {
    if (!files || files.length === 0 || !editing?.id) return;
    setUploadingImg(true);
    try {
      const supabase = getRequiredSupabaseClient();
      const hasPrimary = editingImages.some((i) => i.is_primary);
      const inserted: ProductImageRecord[] = [];

      for (let i = 0; i < files.length; i++) {
        const uploaded = await uploadWebsiteMedia(files[i], 'products');
        const { data, error } = await supabase
          .from('product_images')
          .insert({
            product_id: editing.id,
            image_url: uploaded.publicUrl,
            storage_path: uploaded.storagePath,
            alt_text: editing.name,
            is_primary: !hasPrimary && i === 0,
            display_order: editingImages.length + i + 1,
          })
          .select('*')
          .single();
        if (error) throw error;
        inserted.push(data as ProductImageRecord);
      }

      setEditingImages((prev) => [...prev, ...inserted]);
      showToast('Images uploaded', 'success');
      await onChanged();
    } catch (err) {
      showToast(
        'Image upload failed',
        'error',
        err instanceof Error ? err.message : 'Unable to upload image.',
      );
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSetPrimaryImage = async (imageId: string) => {
    if (!editing?.id) return;
    try {
      const supabase = getRequiredSupabaseClient();
      await supabase
        .from('product_images')
        .update({ is_primary: false })
        .eq('product_id', editing.id);
      const { error } = await supabase
        .from('product_images')
        .update({ is_primary: true })
        .eq('id', imageId);
      if (error) throw error;

      setEditingImages((prev) =>
        prev.map((img) => ({ ...img, is_primary: img.id === imageId })),
      );
      showToast('Primary image updated', 'success');
      await onChanged();
    } catch (err) {
      showToast(
        'Update failed',
        'error',
        err instanceof Error ? err.message : 'Unable to set primary image.',
      );
    }
  };

  const handleRemoveImage = async (img: ProductImageRecord) => {
    try {
      const supabase = getRequiredSupabaseClient();
      const { error } = await supabase.from('product_images').delete().eq('id', img.id);
      if (error) throw error;
      if (img.storage_path) {
        await deleteWebsiteMedia(img.storage_path).catch(() => undefined);
      }
      setEditingImages((prev) => prev.filter((item) => item.id !== img.id));
      showToast('Image removed', 'success');
      await onChanged();
    } catch (err) {
      showToast(
        'Failed to remove image',
        'error',
        err instanceof Error ? err.message : 'Delete error.',
      );
    }
  };

  const toggleProductFlag = async (
    product: ProductRecord,
    field: 'is_featured' | 'is_published',
  ) => {
    try {
      const supabase = getRequiredSupabaseClient();
      const { error } = await supabase
        .from('products')
        .update({ [field]: !product[field] })
        .eq('id', product.id);
      if (error) throw error;
      showToast('Product updated', 'success');
      await onChanged();
    } catch (err) {
      showToast(
        'Update failed',
        'error',
        err instanceof Error ? err.message : 'Could not update status.',
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const supabase = getRequiredSupabaseClient();
      const storagePaths = (deleteTarget.product_images ?? [])
        .map((i) => i.storage_path)
        .filter((p): p is string => Boolean(p));

      const { error } = await supabase.from('products').delete().eq('id', deleteTarget.id);
      if (error) throw error;

      for (const path of storagePaths) {
        await deleteWebsiteMedia(path).catch(() => undefined);
      }

      showToast('Product deleted', 'success', `${deleteTarget.name} has been removed.`);
      setDeleteTarget(null);
      setSelectedProductIds((current) => {
        const next = new Set(current);
        next.delete(deleteTarget.id);
        return next;
      });
      await onChanged();
    } catch (err) {
      showToast(
        'Delete failed',
        'error',
        err instanceof Error ? err.message : 'Could not delete product.',
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleConfirmBulkDelete = async () => {
    const ids = [...selectedProductIds];
    if (ids.length === 0) return;
    setDeleting(true);
    try {
      const supabase = getRequiredSupabaseClient();
      const selectedProducts = products.filter((product) => ids.includes(product.id));
      const storagePaths = selectedProducts.flatMap((product) =>
        (product.product_images ?? [])
          .map((image) => image.storage_path)
          .filter((path): path is string => Boolean(path)),
      );

      const { error } = await supabase.from('products').delete().in('id', ids);
      if (error) throw error;

      await Promise.all(storagePaths.map((path) => deleteWebsiteMedia(path).catch(() => undefined)));
      setSelectedProductIds(new Set());
      setBulkDeleteOpen(false);
      showToast('Products deleted', 'success', `${selectedProducts.length} product(s) removed.`);
      await onChanged();
    } catch (err) {
      showToast(
        'Bulk delete failed',
        'error',
        err instanceof Error ? err.message : 'Could not delete selected products.',
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-burgundy">Product Management</h2>
          <p className="text-xs text-espresso/75">
            Add, edit, price, feature, publish, and upload multiple images for jewellery items.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-golden-glass px-5 py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-burgundy/65" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name, SKU, metal or category..."
          className="luxury-input pl-10"
        />
      </div>

      {/* Product Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="glass-luxury-card max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between border-b border-gold/30 pb-3">
              <h3 className="font-display text-xl font-bold text-burgundy">
                {editing.id ? 'Edit Jewellery Product' : 'Add New Jewellery Product'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full p-1.5 text-espresso/60 hover:bg-black/5"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Product Name *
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
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.slug}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, slug: slugify(e.target.value) } : null,
                      )
                    }
                    className="luxury-input font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">Jewellery Collection *</label>
                  <select
                    value={editing.collection_type}
                    onChange={(e) => setEditing((prev) => prev ? { ...prev, collection_type: e.target.value as ProductFormState['collection_type'] } : null)}
                    className="luxury-input"
                  >
                    <option value="ladies">Ladies Jewellery</option>
                    <option value="gents">Gents Jewellery</option>
                    <option value="unisex">Unisex Jewellery</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">Category</label>
                  <select
                    value={editing.category_id}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, category_id: e.target.value } : null,
                      )
                    }
                    className="luxury-input"
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">Metal</label>
                  <select
                    value={editing.metal_id}
                    onChange={(e) => {
                      const found = metals.find((m) => m.id === e.target.value);
                      setEditing((prev) =>
                        prev
                          ? {
                              ...prev,
                              metal_id: e.target.value,
                              metal_type: found?.name ?? prev.metal_type,
                              purity: found?.default_purity || prev.purity,
                            }
                          : null,
                      );
                    }}
                    className="luxury-input"
                  >
                    <option value="">Custom Metal</option>
                    {metals.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Metal Label
                  </label>
                  <input
                    type="text"
                    required
                    value={editing.metal_type}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, metal_type: e.target.value } : null,
                      )
                    }
                    className="luxury-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">Purity</label>
                  <input
                    type="text"
                    value={editing.purity}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, purity: e.target.value } : null))
                    }
                    placeholder="e.g. 22K (916)"
                    className="luxury-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Selling Price ({currencySymbol}) — Leave blank for Price on Request
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editing.selling_price}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, selling_price: e.target.value } : null,
                      )
                    }
                    placeholder="e.g. 99999"
                    className="luxury-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Original Price ({currencySymbol}) — Optional (Crossed Out)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editing.original_price}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, original_price: e.target.value } : null,
                      )
                    }
                    placeholder="e.g. 125000"
                    className="luxury-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Weight (Grams)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.001"
                    value={editing.weight_grams}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, weight_grams: e.target.value } : null,
                      )
                    }
                    placeholder="e.g. 24.500"
                    className="luxury-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Weight Display Label
                  </label>
                  <input
                    type="text"
                    value={editing.weight_display}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, weight_display: e.target.value } : null,
                      )
                    }
                    placeholder="e.g. 24.50 g"
                    className="luxury-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">SKU</label>
                  <input
                    type="text"
                    value={editing.sku}
                    onChange={(e) =>
                      setEditing((prev) => (prev ? { ...prev, sku: e.target.value } : null))
                    }
                    placeholder="e.g. SSK-GN-109"
                    className="luxury-input"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-espresso">
                    Availability
                  </label>
                  <select
                    value={editing.availability}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev
                          ? { ...prev, availability: e.target.value as ProductAvailability }
                          : null,
                      )
                    }
                    className="luxury-input"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="limited_stock">Limited Stock</option>
                    <option value="made_to_order">Made to Order</option>
                    <option value="out_of_stock">Currently Sold Out</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-espresso">Description</label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, description: e.target.value } : null,
                    )
                  }
                  className="luxury-input"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 rounded-2xl border border-gold/30 bg-white/75 px-4 py-3">
                <label className="flex items-center gap-2 text-xs font-semibold text-espresso">
                  <input
                    type="checkbox"
                    checked={editing.is_featured}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, is_featured: e.target.checked } : null,
                      )
                    }
                    className="h-4 w-4 accent-burgundy"
                  />
                  Featured on Homepage
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-espresso">
                  <input
                    type="checkbox"
                    checked={editing.is_published}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, is_published: e.target.checked } : null,
                      )
                    }
                    className="h-4 w-4 accent-burgundy"
                  />
                  Published (Visible to Visitors)
                </label>

                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-espresso">Sort Order</label>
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
              </div>

              {/* Images Section */}
              <div className="rounded-2xl border border-gold/35 bg-white/80 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-burgundy">
                    Product Images (Multiple Supported)
                  </p>
                  <label className="btn-golden-glass cursor-pointer px-4 py-1.5 text-xs">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploadingImg ? 'Uploading...' : 'Upload Images'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      multiple
                      disabled={uploadingImg}
                      className="hidden"
                      onChange={(e) => {
                        if (editing.id) {
                          void handleUploadImmediateImage(e.target.files);
                        } else if (e.target.files) {
                          setPendingFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                {editingImages.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {editingImages.map((img) => (
                      <div
                        key={img.id}
                        className="relative overflow-hidden rounded-xl border border-gold/40 bg-white p-1.5"
                      >
                        <ImageWithFallback
                          src={img.image_url}
                          alt={img.alt_text || editing.name}
                          className="aspect-square w-full rounded-lg object-cover"
                        />
                        <div className="mt-1.5 flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() => void handleSetPrimaryImage(img.id)}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              img.is_primary
                                ? 'bg-burgundy text-white'
                                : 'bg-gold/20 text-espresso hover:bg-gold/40'
                            }`}
                          >
                            {img.is_primary ? 'Primary' : 'Set Primary'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleRemoveImage(img)}
                            aria-label="Delete image"
                            className="rounded-full p-1 text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {pendingFiles.length > 0 && (
                  <div className="mt-3">
                    <p className="mb-1 text-xs font-medium text-espresso/75">
                      Queued for upload upon save ({pendingFiles.length}):
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {pendingFiles.map((file, idx) => (
                        <span
                          key={`${file.name}-${idx}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-cream px-3 py-1 text-xs"
                        >
                          {file.name}
                          <button
                            type="button"
                            onClick={() =>
                              setPendingFiles((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="text-red-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-full border border-gold/50 bg-white px-5 py-2.5 text-xs font-semibold text-espresso"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-golden-glass px-7 py-2.5 text-xs sm:text-sm"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Table */}
      <div className="glass-luxury-card overflow-hidden rounded-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/25 bg-white/60 px-4 py-3">
          <div className="flex items-center gap-3 text-xs text-espresso/75">
            <label className="inline-flex cursor-pointer items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={allFilteredSelected}
                onChange={toggleFilteredSelection}
                disabled={filtered.length === 0 || deleting}
                aria-label="Select all filtered products"
                className="h-4 w-4 accent-burgundy"
              />
              Select all shown
            </label>
            <span>{selectedProductIds.size} selected</span>
          </div>
          <button
            type="button"
            onClick={() => setBulkDeleteOpen(true)}
            disabled={selectedProductIds.size === 0 || deleting}
            className="inline-flex items-center gap-2 rounded-full bg-red-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete selected ({selectedProductIds.size})
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-gold/35 bg-white/80 text-[11px] uppercase tracking-wider text-burgundy">
              <tr>
                <th className="px-4 py-3">
                  <span className="sr-only">Select</span>
                </th>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category / Metal</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gold/20">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-espresso/65">
                    No products match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => {
                  const thumb = product.product_images?.[0]?.image_url;
                  return (
                    <tr key={product.id} className={selectedProductIds.has(product.id) ? 'bg-red-50/50 hover:bg-red-50' : 'hover:bg-white/55'}>
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedProductIds.has(product.id)}
                          onChange={() => toggleProductSelection(product.id)}
                          disabled={deleting}
                          aria-label={`Select ${product.name}`}
                          className="h-4 w-4 accent-burgundy"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <ImageWithFallback
                            src={thumb}
                            alt={product.name}
                            className="h-12 w-12 shrink-0 rounded-xl border border-gold/30 object-cover"
                          />
                          <div>
                            <p className="font-display font-bold text-espresso">{product.name}</p>
                            <p className="text-[11px] text-espresso/60">
                              {product.sku ? `${product.sku} • ` : ''}
                              {product.weight_display ||
                                (product.weight_grams ? `${product.weight_grams} g` : 'Weight N/A')}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-espresso">
                          {product.category?.name || 'Uncategorized'}
                        </p>
                        <p className="text-[11px] text-espresso/65">
                          {product.metal_type} {product.purity ? `(${product.purity})` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-burgundy">
                          {product.selling_price !== null
                            ? formatCurrency(product.selling_price, currencySymbol)
                            : 'Price on Request'}
                        </p>
                        {product.original_price !== null && (
                          <p className="text-[11px] text-espresso/50 line-through">
                            {formatCurrency(product.original_price, currencySymbol)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => void toggleProductFlag(product, 'is_published')}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              product.is_published
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-stone-200 text-stone-700'
                            }`}
                          >
                            {product.is_published ? (
                              <Eye className="h-3 w-3" />
                            ) : (
                              <EyeOff className="h-3 w-3" />
                            )}
                            {product.is_published ? 'Published' : 'Draft'}
                          </button>

                          <button
                            type="button"
                            onClick={() => void toggleProductFlag(product, 'is_featured')}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              product.is_featured
                                ? 'bg-gold/35 text-espresso'
                                : 'bg-white text-espresso/60 border border-gold/30'
                            }`}
                          >
                            <Star className="h-3 w-3" />
                            Featured
                          </button>
                        </div>
                        <p className="mt-1 text-[10px] text-espresso/60">
                          {formatAvailabilityLabel(product.availability)}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(product)}
                            className="rounded-full border border-gold/40 bg-white p-2 text-espresso hover:border-burgundy hover:text-burgundy"
                            aria-label={`Edit ${product.name}`}
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            className="rounded-full border border-red-200 bg-white p-2 text-red-700 hover:bg-red-50"
                            aria-label={`Delete ${product.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        open={bulkDeleteOpen}
        title={`Delete ${selectedProductIds.size} selected product(s)?`}
        message="This permanently deletes all selected products and their associated stored images. This action cannot be undone."
        loading={deleting}
        onCancel={() => setBulkDeleteOpen(false)}
        onConfirm={() => void handleConfirmBulkDelete()}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Jewellery Product?"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}" and its associated images? This action cannot be undone.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
