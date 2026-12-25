import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, ProductRecord } from '../types/database';
import { getPrimaryProductImage } from '../lib/formatters';

const CART_STORAGE_KEY = 'ssk_cart_v1';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  estimatedTotal: number;
  hasPricedItems: boolean;
  hasUnpricedItems: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: ProductRecord, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function readStoredCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item.productId === 'string' &&
        typeof item.slug === 'string' &&
        typeof item.name === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0,
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readStoredCart());
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [items]);

  const addToCart = useCallback((product: ProductRecord, quantity = 1) => {
    const safeQty = Math.max(1, Math.floor(quantity));
    const imageUrl = getPrimaryProductImage(product);

    setItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                name: product.name,
                slug: product.slug,
                imageUrl,
                sellingPrice:
                  product.selling_price !== null ? Number(product.selling_price) : null,
                originalPrice:
                  product.original_price !== null ? Number(product.original_price) : null,
                quantity: item.quantity + safeQty,
              }
            : item,
        );
      }

      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          imageUrl,
          metalType: product.metal_type,
          purity: product.purity,
          weightDisplay:
            product.weight_display ||
            (product.weight_grams !== null ? `${product.weight_grams} g` : null),
          sellingPrice:
            product.selling_price !== null ? Number(product.selling_price) : null,
          originalPrice:
            product.original_price !== null ? Number(product.original_price) : null,
          quantity: safeQty,
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId ? { ...item, quantity: Math.floor(quantity) } : item,
      ),
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const summary = useMemo(() => {
    let itemCount = 0;
    let estimatedTotal = 0;
    let hasPricedItems = false;
    let hasUnpricedItems = false;

    for (const item of items) {
      itemCount += item.quantity;
      if (item.sellingPrice !== null) {
        hasPricedItems = true;
        estimatedTotal += item.sellingPrice * item.quantity;
      } else {
        hasUnpricedItems = true;
      }
    }

    return { itemCount, estimatedTotal, hasPricedItems, hasUnpricedItems };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...summary,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
