import Link from 'next/link';
import { Store, Clock, Phone, MapPin, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-white border-t border-gray-200 mt-16">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2 font-bold text-lg text-gray-900 mb-3">
              <Store className="h-5 w-5 text-brand-600" />
              Why So Cheezy!
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed">
              Fresh, cheesy, homemade food delivered to your doorstep. Why settle for less?
            </p>
          </div>

          {/* Info */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wider">Hours & Info</h3>
            <div className="space-y-2 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-500" />
                <span>10:00 AM — 10:00 PM</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-500" />
                <span>Why So Cheezy! Kitchen</span>
              </div>
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wider">Quick Links</h3>
            <div className="space-y-2 text-sm">
              <Link href="/" className="block text-gray-500 hover:text-brand-600 transition-colors">Menu</Link>
              <Link href="/cart" className="block text-gray-500 hover:text-brand-600 transition-colors">Cart</Link>
              <Link href="/order-history" className="block text-gray-500 hover:text-brand-600 transition-colors">Order History</Link>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-400">
            &copy; {new Date().getFullYear()} Why So Cheezy! All rights reserved.
          </p>
          <p className="text-xs text-gray-400 flex items-center gap-1">
            Made with <Heart className="h-3 w-3 text-red-400" /> for cheese lovers
          </p>
        </div>
      </div>
    </footer>
  );
}
