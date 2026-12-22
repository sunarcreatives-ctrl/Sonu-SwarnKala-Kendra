import type { CartItem, ProductRecord, StoreSettingsRecord } from '../types/database';
import { formatCurrency } from './formatters';
import { getSiteUrl } from './supabase';

export function normalizeWhatsAppNumber(rawNumber: string): string {
  const digits = rawNumber.replace(/\D/g, '');
  if (!digits) return '919876543210';
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildProductWhatsAppUrl(
  product: ProductRecord,
  settings: StoreSettingsRecord | null,
): string {
  const phone = normalizeWhatsAppNumber(settings?.whatsapp_number ?? '919876543210');
  const siteUrl = getSiteUrl(settings?.production_site_url);
  const productUrl = `${siteUrl}/products/${product.slug}`;
  const currency = settings?.currency_symbol ?? '₹';

  const details: string[] = [
    `Namaste ${settings?.store_name ?? 'Sonu Swarn Kala Kendra'},`,
    `I would like to enquire about this jewellery piece:`,
    ``,
    `*Product:* ${product.name}`,
    `*Metal:* ${product.metal_type}${product.purity ? ` (${product.purity})` : ''}`,
  ];

  if (product.weight_display || product.weight_grams) {
    details.push(
      `*Weight:* ${product.weight_display || `${product.weight_grams} g`}`,
    );
  }

  details.push(
    `*Price:* ${
      product.selling_price !== null
        ? formatCurrency(product.selling_price, currency)
        : 'Price on Request'
    }`,
  );

  if (product.sku) {
    details.push(`*SKU:* ${product.sku}`);
  }

  details.push(`*Product Link:* ${productUrl}`);
  details.push(``, `Please share availability and final details.`);

  return `https://wa.me/${phone}?text=${encodeURIComponent(details.join('\n'))}`;
}

export function buildCartWhatsAppUrl(
  items: CartItem[],
  settings: StoreSettingsRecord | null,
): string {
  const phone = normalizeWhatsAppNumber(settings?.whatsapp_number ?? '919876543210');
  const siteUrl = getSiteUrl(settings?.production_site_url);
  const currency = settings?.currency_symbol ?? '₹';

  const lines: string[] = [
    `Namaste ${settings?.store_name ?? 'Sonu Swarn Kala Kendra'},`,
    `I would like to enquire about the following selected items from my cart:`,
    ``,
  ];

  let pricedSubtotal = 0;
  let hasUnpricedItems = false;

  items.forEach((item, index) => {
    const productUrl = `${siteUrl}/products/${item.slug}`;
    const unitPriceLabel =
      item.sellingPrice !== null
        ? formatCurrency(item.sellingPrice, currency)
        : 'Price on Request';

    if (item.sellingPrice !== null) {
      pricedSubtotal += item.sellingPrice * item.quantity;
    } else {
      hasUnpricedItems = true;
    }

    lines.push(`${index + 1}. *${item.name}*`);
    lines.push(`   Quantity: ${item.quantity}`);
    lines.push(
      `   Unit Price: ${unitPriceLabel}${
        item.sellingPrice !== null && item.quantity > 1
          ? ` (Subtotal: ${formatCurrency(item.sellingPrice * item.quantity, currency)})`
          : ''
      }`,
    );
    lines.push(`   Link: ${productUrl}`);
    lines.push(``);
  });

  if (pricedSubtotal > 0) {
    lines.push(
      `*Estimated Total:* ${formatCurrency(pricedSubtotal, currency)}${
        hasUnpricedItems ? ' (+ Price on Request items)' : ''
      }`,
    );
  } else {
    lines.push(`*Estimated Total:* Price on Request`);
  }

  lines.push(``, `Please let me know availability and current store details.`);

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}
