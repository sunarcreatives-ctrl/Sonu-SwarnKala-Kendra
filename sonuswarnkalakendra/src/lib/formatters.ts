import type { ProductAvailability, ProductImageRecord, ProductRecord } from '../types/database';

export function formatCurrency(
  amount: number | null | undefined,
  currencySymbol = '₹',
): string {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'Price on Request';
  }
  const numericValue = Number(amount);
  return `${currencySymbol} ${numericValue.toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;
}

export function calculateDiscountPercentage(
  originalPrice: number | null | undefined,
  sellingPrice: number | null | undefined,
): number | null {
  if (
    originalPrice === null ||
    originalPrice === undefined ||
    sellingPrice === null ||
    sellingPrice === undefined
  ) {
    return null;
  }
  const orig = Number(originalPrice);
  const sell = Number(sellingPrice);
  if (orig <= 0 || sell <= 0 || sell >= orig) {
    return null;
  }
  return Math.round(((orig - sell) / orig) * 100);
}

export function formatDateShort(dateInput: string | null | undefined): string {
  if (!dateInput) return 'Recently updated';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return 'Recently updated';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatAvailabilityLabel(availability: ProductAvailability): string {
  switch (availability) {
    case 'in_stock':
      return 'In Stock';
    case 'limited_stock':
      return 'Limited Stock';
    case 'made_to_order':
      return 'Made to Order';
    case 'out_of_stock':
      return 'Currently Sold Out';
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getSortedProductImages(product: ProductRecord): ProductImageRecord[] {
  const imgs = [...(product.product_images ?? [])];
  return imgs.sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.display_order - b.display_order;
  });
}

export function getPrimaryProductImage(product: ProductRecord): string {
  const sorted = getSortedProductImages(product);
  return sorted[0]?.image_url || '/images/cat-gold-necklace.webp';
}

export function formatTelHref(phoneNumber: string): string {
  const cleaned = phoneNumber.replace(/[^+\d]/g, '');
  return `tel:${cleaned || '+919876543210'}`;
}
