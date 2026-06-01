import Link from 'next/link';
import { UtensilsCrossed } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="food-placeholder w-24 h-24 mb-8 mx-auto">
        <UtensilsCrossed className="h-10 w-10 text-white" />
      </div>
      <h1 className="text-6xl font-bold text-gray-900 mb-2">404</h1>
      <p className="text-xl text-gray-600 mb-2">Page not found</p>
      <p className="text-gray-500 mb-8 max-w-md">
        Looks like this dish isn&apos;t on our menu. Let&apos;s get you back to ordering some delicious food.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 text-white font-semibold rounded-2xl hover:bg-brand-700 transition-all active:scale-97 shadow-lg shadow-brand-600/25"
      >
        <UtensilsCrossed className="h-5 w-5" />
        Back to Menu
      </Link>
    </div>
  );
}
