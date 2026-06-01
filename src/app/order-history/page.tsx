'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Order } from '@/lib/types';
import { formatPrice, formatDate, getStatusInfo } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, ShoppingBag, Clock, ChevronRight, Phone, UtensilsCrossed } from 'lucide-react';
import Link from 'next/link';

export default function OrderHistoryPage() {
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    setError('');
    setLoading(true);
    setSearched(true);

    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('customer_phone', cleanPhone)
      .order('created_at', { ascending: false });

    setOrders(data || []);
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-fadeIn">
      {/* ── Header ───────────────────────────────────── */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Order History</h1>
        <p className="text-gray-500 mt-1">View all your past orders</p>
      </div>

      {/* ── Search Card ──────────────────────────────── */}
      <div className="card-static p-6 mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-2xl bg-brand-100 flex items-center justify-center">
            <Phone className="h-5 w-5 text-brand-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">Find Your Orders</h2>
            <p className="text-sm text-gray-500">Enter your phone number to look up your orders</p>
          </div>
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <Input
              placeholder="10-digit mobile number"
              value={phone}
              onChange={(e) => { setPhone(e.target.value); setError(''); }}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              error={error}
              type="tel"
            />
          </div>
          <Button onClick={handleSearch} loading={loading} className="flex-shrink-0">
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
          </Button>
        </div>
      </div>

      {/* ── Loading ──────────────────────────────────── */}
      {loading && (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-brand-600 border-t-transparent" />
        </div>
      )}

      {/* ── Empty State ──────────────────────────────── */}
      {!loading && searched && orders.length === 0 && (
        <div className="text-center py-16 animate-fadeIn">
          <div className="food-placeholder w-20 h-20 mx-auto mb-5 bg-gradient-to-br from-gray-200 to-gray-300">
            <ShoppingBag className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">No orders found</h3>
          <p className="text-sm text-gray-500 mb-6">No orders were found with this phone number.</p>
          <Link href="/">
            <Button variant="outline">
              <UtensilsCrossed className="h-4 w-4" />
              Start Ordering
            </Button>
          </Link>
        </div>
      )}

      {/* ── Orders List ──────────────────────────────── */}
      {!loading && orders.length > 0 && (
        <div className="space-y-3 animate-slideUp">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm text-gray-500">
              <span className="font-medium text-gray-900">{orders.length}</span> order{orders.length !== 1 ? 's' : ''} found
            </p>
          </div>
          {orders.map((order, i) => {
            const statusInfo = getStatusInfo(order.order_status);
            return (
              <Link
                key={order.id}
                href={`/orders/${order.order_number}`}
                className="card p-5 flex items-start gap-4 animate-slideUp group"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="h-12 w-12 rounded-2xl bg-brand-50 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-100 transition-colors">
                  <ShoppingBag className="h-5 w-5 text-brand-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-bold text-gray-900 group-hover:text-brand-600 transition-colors">
                        {order.order_number}
                      </span>
                      <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-0.5">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDate(order.created_at)}
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-2xl text-[10px] font-bold uppercase tracking-wider flex-shrink-0 ${statusInfo.color}`}>
                      {statusInfo.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                    <span className="text-sm text-gray-500">
                      {order.payment_method === 'cod' ? 'Cash on Delivery' : 'UPI'}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-brand-600">{formatPrice(order.total_amount)}</span>
                      <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-brand-500 transition-colors" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
