-- Add an explicit audience/collection field for product catalog separation.
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS collection_type text NOT NULL DEFAULT 'unisex'
  CHECK (collection_type IN ('ladies', 'gents', 'unisex'));

CREATE INDEX IF NOT EXISTS products_collection_type_idx
  ON public.products (collection_type, is_published, display_order);
