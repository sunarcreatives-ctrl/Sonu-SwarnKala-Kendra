import { getRequiredSupabaseClient } from './supabase';

export const MEDIA_BUCKET = 'website-media';
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export type MediaFolder =
  | 'products'
  | 'categories'
  | 'hero'
  | 'logo'
  | 'metals'
  | 'general';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/svg+xml',
]);

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return 'Unsupported file format. Please upload JPG, PNG, WebP, AVIF, or SVG images.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image exceeds the 5 MB limit. Please compress or choose a smaller file.';
  }
  return null;
}

export async function uploadWebsiteMedia(
  file: File,
  folder: MediaFolder,
): Promise<{ publicUrl: string; storagePath: string }> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const supabase = getRequiredSupabaseClient();
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const safeBaseName = file.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 40);
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const storagePath = `${folder}/${safeBaseName || 'image'}-${uniqueSuffix}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath);
  if (!data?.publicUrl) {
    throw new Error('Image uploaded, but failed to generate public URL.');
  }

  return {
    publicUrl: data.publicUrl,
    storagePath,
  };
}

export async function deleteWebsiteMedia(storagePath: string): Promise<void> {
  if (!storagePath) return;
  const supabase = getRequiredSupabaseClient();
  const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([storagePath]);
  if (error) {
    throw new Error(`Failed to delete media: ${error.message}`);
  }
}

export interface StorageFileEntry {
  name: string;
  folder: MediaFolder;
  storagePath: string;
  publicUrl: string;
  size: number | null;
  updatedAt: string | null;
}

export async function listFolderMedia(folder: MediaFolder): Promise<StorageFileEntry[]> {
  const supabase = getRequiredSupabaseClient();
  const { data, error } = await supabase.storage.from(MEDIA_BUCKET).list(folder, {
    limit: 100,
    sortBy: { column: 'updated_at', order: 'desc' },
  });

  if (error) {
    throw new Error(`Failed to list ${folder} images: ${error.message}`);
  }

  return (data ?? [])
    .filter((entry) => entry.name && !entry.name.startsWith('.'))
    .map((entry) => {
      const storagePath = `${folder}/${entry.name}`;
      const { data: urlData } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath);
      const metadata = entry.metadata as { size?: number } | null;
      return {
        name: entry.name,
        folder,
        storagePath,
        publicUrl: urlData.publicUrl,
        size: typeof metadata?.size === 'number' ? metadata.size : null,
        updatedAt: entry.updated_at ?? entry.created_at ?? null,
      };
    });
}
