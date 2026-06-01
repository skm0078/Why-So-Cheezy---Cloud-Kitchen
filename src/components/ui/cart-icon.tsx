'use client';

import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/cart-context';
import Link from 'next/link';

export function CartIcon() {
  const { itemCount } = useCart();

  return (
    <Link
      href="/cart"
      className="relative p-2.5 rounded-xl text-gray-600 hover:text-brand-600 hover:bg-brand-50 transition-all active:scale-95"
    >
      <ShoppingBag className="h-5 w-5" />
      {itemCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 bg-brand-600 text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-lg shadow-brand-600/30 animate-scaleIn">
          {itemCount > 9 ? '9+' : itemCount}
        </span>
      )}
    </Link>
  );
}
