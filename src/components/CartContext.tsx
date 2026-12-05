'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import type { CartItem } from '@/lib/pricing';
import { findPack } from '@/lib/products';
import { track } from '@/lib/track';

type Cart = {
  items: CartItem[];
  add: (productId: string, packId: string, qty?: number) => void;
  update: (index: number, patch: Partial<CartItem>) => void;
  remove: (index: number) => void;
  addLine: () => void;
  clear: () => void;
  /** ক্রেতা নিজে কিছু বেছে নিলে মোট প্যাকের সংখ্যা, নইলে ০ (হেডার/স্টিকি বারের ব্যাজে দেখায়) */
  count: number;
};

const DEFAULT_ITEM: CartItem = { productId: 'sukkari', packId: '1kg', qty: 1 };

const CartCtx = createContext<Cart | null>(null);
export { CartCtx };

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([DEFAULT_ITEM]);
  // কেউ প্রোডাক্ট কার্ড থেকে অর্ডার করলে ডিফল্ট লাইন বদলে যাবে
  const [isDefault, setIsDefault] = useState(true);

  const add = useCallback(
    (productId: string, packId: string, qty = 1) => {
      const found = findPack(productId, packId);
      if (found) {
        track('AddToCart', {
          content_ids: [productId],
          content_name: found.product.name,
          content_type: 'product',
          value: found.pack.price * qty,
        });
      }
      setItems((prev) => {
        if (isDefault) return [{ productId, packId, qty }];
        const i = prev.findIndex(
          (x) => x.productId === productId && x.packId === packId
        );
        if (i >= 0)
          return prev.map((x, j) =>
            j === i ? { ...x, qty: Math.min(50, x.qty + qty) } : x
          );
        return [...prev, { productId, packId, qty }];
      });
      setIsDefault(false);
      document
        .getElementById('order')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [isDefault]
  );

  const update = useCallback((index: number, patch: Partial<CartItem>) => {
    setIsDefault(false);
    setItems((prev) =>
      prev.map((x, i) => (i === index ? { ...x, ...patch } : x))
    );
  }, []);

  const remove = useCallback((index: number) => {
    setIsDefault(false);
    setItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const addLine = useCallback(() => {
    setIsDefault(false);
    setItems((prev) => [...prev, { productId: 'ajwa', packId: '1kg', qty: 1 }]);
  }, []);

  // অর্ডার সফল হলে কার্ট আবার শুরুর অবস্থায়
  const clear = useCallback(() => {
    setItems([DEFAULT_ITEM]);
    setIsDefault(true);
  }, []);

  const count = isDefault ? 0 : items.reduce((n, x) => n + x.qty, 0);
  const value = useMemo(
    () => ({ items, add, update, remove, addLine, clear, count }),
    [items, add, update, remove, addLine, clear, count]
  );
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error('useCart must be used inside CartProvider');
  return c;
}
