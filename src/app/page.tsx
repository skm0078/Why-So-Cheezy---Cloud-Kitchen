'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Category, MenuItem } from '@/lib/types';
import { useCart } from '@/context/cart-context';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import { MenuSkeleton } from '@/components/ui/skeleton';
import { DEMO_CATEGORIES, DEMO_MENU_ITEMS } from '@/lib/seed-data';
import {
  Clock,
  MapPin,
  Plus,
  Minus,
  ShoppingBag,
  ChevronRight,
  UtensilsCrossed,
  Star,
} from 'lucide-react';

// ── Food Image Placeholder ──────────────────────────────

function FoodImage({ name }: { name: string }) {
  const gradients = [
    'from-yellow-200 to-yellow-500',
    'from-yellow-100 to-amber-400',
    'from-amber-100 to-yellow-600',
    'from-yellow-200 to-amber-500',
    'from-amber-200 to-yellow-600',
  ];
  const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const gradient = gradients[hash % gradients.length];

  return (
    <div className={`food-placeholder w-20 h-20 flex-shrink-0 bg-gradient-to-br ${gradient}`}>
      <UtensilsCrossed className="h-7 w-7 text-white/70" />
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const { addItem, updateQuantity, items } = useCart();

  useEffect(() => {
    async function loadData() {
      const [catRes, itemRes] = await Promise.all([
        supabase.from('categories').select('*').order('display_order'),
        supabase.from('menu_items').select('*').order('name'),
      ]);
      let categoriesData = catRes.data;
      let itemsData = itemRes.data;

      // If Supabase is not configured or empty, use demo data
      if (!categoriesData || categoriesData.length === 0) {
        categoriesData = DEMO_CATEGORIES;
        itemsData = DEMO_MENU_ITEMS;
      }

      if (categoriesData) setCategories(categoriesData);
      if (itemsData) setMenuItems(itemsData);
      if (categoriesData && categoriesData.length > 0) {
        setSelectedCategory(categoriesData[0].slug);
      }
      setLoading(false);
    }
    loadData();
  }, []);

  const filteredItems = selectedCategory
    ? menuItems.filter((item) => {
        const cat = categories.find((c) => c.slug === selectedCategory);
        return cat ? item.category_id === cat.id : true;
      })
    : menuItems;

  const getItemQuantity = (itemId: string) =>
    items.find((i) => i.menuItem.id === itemId)?.quantity ?? 0;

  // ── Loading ──────────────────────────────────────────
  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8"><MenuSkeleton /></div>;

  const availableItems = filteredItems.filter((i) => i.is_available);
  const unavailableItems = filteredItems.filter((i) => !i.is_available);
  const cartCount = items.reduce((s, i) => s + i.quantity, 0);
  const cartTotal = items.reduce((s, i) => s + i.menuItem.price * i.quantity, 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 pb-28 animate-fadeIn">
      {/* ── Premium Hero ─────────────────────────────── */}
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-1">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="relative rounded-2xl bg-gradient-to-br from-brand-600/90 via-brand-700/80 to-brand-900/90 backdrop-blur-sm p-6 sm:p-8">
          <div className="flex items-center gap-2 text-brand-200 text-xs font-semibold uppercase tracking-widest mb-3">
            <Star className="h-3.5 w-3.5 fill-brand-300" />
            Fresh & Homemade
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight mb-3">
            Your Daily Dose of
            <br />
            <span className="text-brand-200">Homemade Goodness</span>
          </h1>
          <p className="text-brand-100/80 text-sm sm:text-base max-w-lg mb-6">
            Order cheesy, delicious meals prepared with love. Fresh ingredients, bold flavors, delivered to your door.
          </p>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm">
            <div className="flex items-center gap-2 text-brand-100 bg-white/10 rounded-2xl px-4 py-2 backdrop-blur-sm">
              <Clock className="h-4 w-4" />
              <span className="font-medium">10 AM — 10 PM</span>
            </div>
            <div className="flex items-center gap-2 text-brand-100 bg-white/10 rounded-2xl px-4 py-2 backdrop-blur-sm">
              <MapPin className="h-4 w-4" />
              <span className="font-medium">Delivery within 10 km radius</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Category Pills ───────────────────────────── */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Our Menu</h2>
          <Link
            href="/order-history"
            className="text-sm text-brand-600 font-medium hover:text-brand-700 transition-colors flex items-center gap-0.5"
          >
            My Orders <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {categories.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {categories.map((cat, i) => {
              const count = menuItems.filter(
                (m) => m.category_id === cat.id && m.is_available
              ).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`relative flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-medium whitespace-nowrap transition-all duration-200 animate-slideUp ${
                    selectedCategory === cat.slug
                      ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/25 scale-105'
                      : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-300 hover:text-brand-600 shadow-sm'
                  }`}
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  {cat.name}
                  <span
                    className={`text-xs px-1.5 py-0.5 rounded-full ${
                      selectedCategory === cat.slug
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Menu Grid ────────────────────────────────── */}
      {availableItems.length === 0 ? (
        <div className="card-static p-12 text-center animate-fadeIn">
          <div className="food-placeholder w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-gray-200 to-gray-300">
            <UtensilsCrossed className="h-7 w-7 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-1">Nothing here yet</h3>
          <p className="text-sm text-gray-500">This category is empty. Check back soon!</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {availableItems.map((item, i) => {
            const qty = getItemQuantity(item.id);
            return (
              <div
                key={item.id}
                className="card p-0 overflow-hidden animate-slideUp group"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="p-4 flex gap-4">
                  <FoodImage name={item.name} />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-brand-600 transition-colors">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="text-sm text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-lg font-bold text-brand-600 tracking-tight">
                        {formatPrice(item.price)}
                      </span>
                      {qty === 0 ? (
                        <Button
                          size="sm"
                          onClick={() => addItem(item)}
                          className="flex items-center gap-1"
                        >
                          <Plus className="h-4 w-4" /> Add
                        </Button>
                      ) : (
                        <div className="flex items-center gap-1.5 bg-brand-50 rounded-2xl p-1">
                          <button
                            onClick={() => updateQuantity(item.id, qty - 1)}
                            className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-white text-brand-600 transition-colors"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="font-bold text-sm w-7 text-center text-brand-700">
                            {qty}
                          </span>
                          <button
                            onClick={() => addItem(item)}
                            className="h-8 w-8 flex items-center justify-center rounded-xl hover:bg-white text-brand-600 transition-colors"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Unavailable Items ────────────────────────── */}
      {unavailableItems.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Sold Out
            </span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {unavailableItems.map((item) => (
              <div
                key={item.id}
                className="card-static p-4 flex gap-4 opacity-50 grayscale"
              >
                <div className="w-20 h-20 rounded-2xl bg-gray-100 flex-shrink-0 flex items-center justify-center">
                  <UtensilsCrossed className="h-7 w-7 text-gray-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-400 line-through">{item.name}</h3>
                  {item.description && (
                    <p className="text-sm text-gray-300 mt-0.5 line-clamp-1">{item.description}</p>
                  )}
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-bold text-gray-400">{formatPrice(item.price)}</span>
                    <span className="text-[10px] font-semibold text-gray-400 bg-gray-100 px-3 py-1 rounded-full uppercase tracking-wider">
                      Unavailable
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Sticky Cart Bar ──────────────────────────── */}
      {items.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-xl border-t border-gray-200/80 shadow-sticky animate-slideUp">
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-brand-50 flex items-center justify-center">
                <ShoppingBag className="h-5 w-5 text-brand-600" />
              </div>
              <div>
                <span className="font-bold text-gray-900">
                  {cartCount} item{cartCount !== 1 ? 's' : ''}
                </span>
                <span className="mx-2 text-gray-300">•</span>
                <span className="font-bold text-brand-600 text-lg">
                  {formatPrice(cartTotal)}
                </span>
              </div>
            </div>
            <Link href="/cart">
              <Button size="md" className="shadow-lg shadow-brand-600/30">
                View Cart
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
