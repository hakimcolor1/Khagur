'use client';

import { useContext } from 'react';
import { CartCtx } from './CartContext';
import { toBn } from '@/lib/format';

/** "অর্ডার করুন" বাটনের পাশে বাছাই করা প্যাকের সংখ্যা — Provider না থাকলে দেখায় না */
export function CartCount() {
  const c = useContext(CartCtx);
  const count = c?.count ?? 0;
  if (!count) return null;
  return (
    <span
      aria-label={`${toBn(count)}টি প্যাক বাছাই করা`}
      className="animate-pop grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-xs font-bold leading-none text-brand-dark"
    >
      {toBn(count)}
    </span>
  );
}
