'use client';

import Link from 'next/link';
import { useCart } from '@/context/cart-context';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import { Trash2, Plus, Minus, ArrowLeft, ShoppingBag, UtensilsCrossed, ChevronRight } from 'lucide-react';

export default function CartPage() {
  const { items, updateQuantity, removeItem, foodTotal, deliveryCharge, totalAmount, clearCart } = useCart();

  // ── Empty State ──────────────────────────────────────
  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-fadeIn">
        <div className="food-placeholder w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-amber-200 to-orange-400">
          <ShoppingBag className="h-10 w-10 text-white/80" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-8 max-w-sm mx-auto">
          Looks like you haven&apos;t added anything yet. Explore our menu and find something delicious!
        </p>
        <Link href="/">
          <Button size="lg" className="shadow-lg shadow-brand-600/25">
            <ArrowLeft className="h-4 w-4" />
            Browse Menu
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-fadeIn">
      {/* ── Header ───────────────────────────────────── */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="h-9 w-9 rounded-xl border border-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:border-gray-300 transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="text-xl font-bold text-gray-900">Your Cart</h1>
        </div>
        <button
          onClick={clearCart}
          className="text-sm font-medium text-red-500 hover:text-red-600 flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-red-50 transition-all"
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear All
        </button>
      </div>

      {/* ── Cart Items ───────────────────────────────── */}
      <div className="space-y-3 mb-6">
        {items.map(({ menuItem, quantity }, i) => (
          <div
            key={menuItem.id}
            className="card p-4 flex items-center gap-4 animate-slideUp"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className="food-placeholder w-14 h-14 bg-gradient-to-br from-amber-200 to-orange-400 flex-shrink-0">
              <UtensilsCrossed className="h-6 w-6 text-white/70" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-gray-900">{menuItem.name}</h3>
              <p className="text-sm font-semibold text-brand-600">{formatPrice(menuItem.price)}</p>
            </div>
            <div className="flex items-center gap-1.5 bg-gray-50 rounded-2xl p-1">
              <button
                onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-white text-gray-500 hover:text-brand-600 transition-all"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-bold text-sm w-8 text-center text-gray-900">{quantity}</span>
              <button
                onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-white text-gray-500 hover:text-brand-600 transition-all"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="text-right min-w-[80px]">
              <p className="font-bold text-gray-900">{formatPrice(menuItem.price * quantity)}</p>
              <button
                onClick={() => removeItem(menuItem.id)}
                className="text-xs font-medium text-red-400 hover:text-red-600 mt-0.5 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ── Order Summary ────────────────────────────── */}
      <div className="card-static p-5 space-y-3 animate-slideUp">
        <h2 className="font-bold text-gray-900">Order Summary</h2>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Food Total</span>
          <span className="font-medium text-gray-900">{formatPrice(foodTotal)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">Delivery Charge</span>
          <span className="font-medium text-gray-900">
            {deliveryCharge > 0 ? formatPrice(deliveryCharge) : 'Free'}
          </span>
        </div>
        <div className="border-t border-gray-100 pt-3 flex justify-between items-baseline">
          <span className="text-sm text-gray-500">Total</span>
          <span className="text-2xl font-bold text-brand-600">{formatPrice(totalAmount)}</span>
        </div>
      </div>

      {/* ── Checkout Button ──────────────────────────── */}
      <Link href="/checkout" className="block mt-6 animate-slideUp">
        <Button size="lg" className="w-full shadow-xl shadow-brand-600/25">
          Proceed to Checkout
          <ChevronRight className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  );
}
