import { useCallback, useEffect, useState } from 'react';
import { Copy, RefreshCw, Trash2, Upload } from 'lucide-react';
import {
  deleteWebsiteMedia,
  listFolderMedia,
  type MediaFolder,
  type StorageFileEntry,
  uploadWebsiteMedia,
} from '../../lib/storage';
import { useToast } from '../../contexts/ToastContext';
import { ImageWithFallback } from '../ImageWithFallback';
import { ConfirmDialog } from './ConfirmDialog';

const FOLDERS: Array<{ id: MediaFolder; label: string }> = [
  { id: 'products', label: 'Products' },
  { id: 'categories', label: 'Categories' },
  { id: 'hero', label: 'Hero Banners' },
  { id: 'logo', label: 'Logos' },
  { id: 'metals', label: 'Metal Icons' },
  { id: 'general', label: 'General' },
];

export function AdminImagesTab() {
  const { showToast } = useToast();
  const [folder, setFolder] = useState<MediaFolder>('products');
  const [files, setFiles] = useState<StorageFileEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<StorageFileEntry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadFiles = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listFolderMedia(folder);
      setFiles(list);
    } catch (err) {
      showToast(
        'Could not load storage images',
        'error',
        err instanceof Error ? err.message : 'Storage error.',
      );
    } finally {
      setLoading(false);
    }
  }, [folder, showToast]);

  useEffect(() => {
    void loadFiles();
  }, [loadFiles]);

  const handleUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(fileList)) {
        await uploadWebsiteMedia(file, folder);
      }
      showToast('Upload complete', 'success', `${fileList.length} image(s) uploaded.`);
      await loadFiles();
    } catch (err) {
      showToast('Upload failed', 'error', err instanceof Error ? err.message : 'Error');
    } finally {
      setUploading(false);
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast('Public URL copied', 'info');
    } catch {
      showToast('Copy failed', 'error', 'Copy manually from the preview.');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteWebsiteMedia(deleteTarget.storagePath);
      showToast('Image deleted from Storage', 'success');
      setDeleteTarget(null);
      await loadFiles();
    } catch (err) {
      showToast('Delete failed', 'error', err instanceof Error ? err.message : 'Error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-burgundy">Image Management</h2>
          <p className="text-xs text-espresso/75">
            Upload, preview, copy public CDN links, and remove unused media in Supabase Storage (
            <code className="font-mono">website-media</code>).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadFiles()}
            className="rounded-full border border-gold/50 bg-white p-2 text-espresso hover:text-burgundy"
            aria-label="Refresh media list"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <label className="btn-golden-glass cursor-pointer px-5 py-2 text-xs">
            <Upload className="h-4 w-4" />
            <span>{uploading ? 'Uploading...' : `Upload to ${folder}`}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
              multiple
              disabled={uploading}
              className="hidden"
              onChange={(e) => {
                void handleUpload(e.target.files);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      {/* Folder Filter */}
      <div className="flex flex-wrap gap-2">
        {FOLDERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFolder(f.id)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              folder === f.id
                ? 'btn-burgundy-glass'
                : 'glass-gold-pill text-espresso hover:text-burgundy'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="glass-luxury-card h-48 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : files.length === 0 ? (
        <div className="glass-luxury-card rounded-3xl p-10 text-center">
          <p className="font-display text-lg font-semibold text-espresso">
            No images in /{folder} yet
          </p>
          <p className="mt-1 text-xs text-espresso/70">
            Upload JPG, PNG, WebP, AVIF, or SVG images (up to 5 MB each).
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {files.map((file) => (
            <div
              key={file.storagePath}
              className="glass-luxury-card flex flex-col overflow-hidden rounded-2xl p-2.5"
            >
              <div className="aspect-square overflow-hidden rounded-xl border border-gold/30 bg-white">
                <ImageWithFallback
                  src={file.publicUrl}
                  alt={file.name}
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-2 truncate text-[11px] font-medium text-espresso">{file.name}</p>
              {file.size !== null && (
                <p className="text-[10px] text-espresso/55">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              )}
              <div className="mt-2 flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => void handleCopyUrl(file.publicUrl)}
                  className="inline-flex items-center gap-1 rounded-full bg-gold/25 px-2.5 py-1 text-[10px] font-semibold text-espresso hover:bg-gold/45"
                >
                  <Copy className="h-3 w-3" />
                  Copy URL
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(file)}
                  aria-label={`Delete ${file.name}`}
                  className="rounded-full p-1.5 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Storage Image?"
        message={`Deleting "${deleteTarget?.name}" from Supabase Storage will break any product or section referencing this file URL. Continue?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
