'use client';

import Link from 'next/link';
import { CartIcon } from './cart-icon';
import { Store } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200/60">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-600/20 group-hover:shadow-xl group-hover:shadow-brand-600/30 transition-shadow">
            <Store className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-gray-900 text-lg leading-tight block">Why So Cheezy!</span>
            <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider leading-tight block">Cloud Kitchen</span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <CartIcon />
        </div>
      </div>
    </header>
  );
}
