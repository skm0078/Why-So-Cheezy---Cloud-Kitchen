'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Order, OrderItem } from '@/lib/types';
import { formatPrice, formatDate, getStatusInfo } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, X, ChefHat, Truck, PackageCheck, Clock, Phone, MapPin, ClipboardList } from 'lucide-react';

const statusActions: Record<string, { next: string; label: string; icon: any; className: string }> = {
  new: { next: 'accepted', label: 'Accept Order', icon: Check, className: 'bg-green-600 hover:bg-green-700' },
  accepted: { next: 'preparing', label: 'Start Preparing', icon: ChefHat, className: 'bg-amber-600 hover:bg-amber-700' },
  preparing: { next: 'out_for_delivery', label: 'Out for Delivery', icon: Truck, className: 'bg-blue-600 hover:bg-blue-700' },
  out_for_delivery: { next: 'delivered', label: 'Mark Delivered', icon: PackageCheck, className: 'bg-green-600 hover:bg-green-700' },
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [filter, setFilter] = useState<string>('active');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
    // Subscribe to real-time updates
    const channel = supabase
      .channel('admin-orders')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => loadOrders()
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [filter]);

  async function loadOrders() {
    let query = supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (filter === 'active') {
      query = query.in('order_status', ['new', 'accepted', 'preparing', 'out_for_delivery']);
    } else if (filter === 'completed') {
      query = query.eq('order_status', 'delivered');
    }

    const { data } = await query;
    if (data) setOrders(data);
    setLoading(false);
  }

  async function updateStatus(orderId: string, newStatus: string) {
    const { error } = await supabase
      .from('orders')
      .update({ order_status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', orderId);

    if (!error) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, order_status: newStatus as any } : o))
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => prev ? { ...prev, order_status: newStatus as any } : null);
      }
    }
  }

  async function loadOrderItems(orderId: string) {
    const { data } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', orderId);
    if (data) setOrderItems(data);
  }

  const selectOrder = async (order: Order) => {
    setSelectedOrder(order);
    await loadOrderItems(order.id);
  };

  const filters = [
    { key: 'active', label: 'Active' },
    { key: 'completed', label: 'Completed' },
    { key: 'all', label: 'All' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-brand-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center gap-3 mb-8">
        <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-600/20">
          <ClipboardList className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-sm text-gray-500">Accept, prepare, and deliver orders</p>
        </div>
      </div>

      {/* ── Filter Tabs ──────────────────────────────── */}
      <div className="flex gap-2 mb-6">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-2xl text-sm font-medium transition-all ${
              filter === f.key
                ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-brand-300 hover:text-brand-600'
            }`}
          >
            {f.label}
            {f.key === 'active' && (
              <span className="ml-2 text-xs px-1.5 py-0.5 rounded-full bg-white/20 text-white">
                {orders.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Main Grid ────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Orders List ──────────────────────────────── */}
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="card-static p-12 text-center">
              <ClipboardList className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p className="font-medium text-gray-500">No {filter !== 'all' ? filter : ''} orders</p>
              <p className="text-sm text-gray-400 mt-0.5">Orders will appear here when customers place them</p>
            </div>
          ) : (
            orders.map((order, i) => {
              const statusInfo = getStatusInfo(order.order_status);
              return (
                <button
                  key={order.id}
                  onClick={() => selectOrder(order)}
                  className={`w-full text-left card p-4 animate-slideUp ${
                    selectedOrder?.id === order.id ? 'ring-2 ring-brand-500 border-brand-500' : ''
                  }`}
                  style={{ animationDelay: `${i * 0.03}s` }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900">{order.order_number}</span>
                      {order.order_status === 'new' && (
                        <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse-soft" />
                      )}
                    </div>
                    <Badge label={statusInfo.label} className={statusInfo.color} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Phone className="h-3.5 w-3.5" />
                      {order.customer_phone}
                    </div>
                    <span className="font-bold text-brand-600">{formatPrice(order.total_amount)}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400 mt-2">
                    <Clock className="h-3 w-3" />
                    {formatDate(order.created_at)}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* ── Order Detail ─────────────────────────────── */}
        <div>
          {selectedOrder ? (
            <div className="card-static p-5 space-y-5 animate-scaleIn">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{selectedOrder.order_number}</h2>
                  <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-0.5">
                    <Clock className="h-3.5 w-3.5" />
                    {formatDate(selectedOrder.created_at)}
                  </div>
                </div>
                <Badge
                  label={getStatusInfo(selectedOrder.order_status).label}
                  className={getStatusInfo(selectedOrder.order_status).color}
                />
              </div>

              {/* Status Actions */}
              {statusActions[selectedOrder.order_status] && selectedOrder.order_status !== 'delivered' && (
                <Button
                  className={`w-full shadow-lg ${statusActions[selectedOrder.order_status].className}`}
                  onClick={() =>
                    updateStatus(selectedOrder.id, statusActions[selectedOrder.order_status].next)
                  }
                >
                  {React.createElement(statusActions[selectedOrder.order_status].icon, { className: 'h-4 w-4' })}
                  {statusActions[selectedOrder.order_status].label}
                </Button>
              )}

              {/* Cancel option */}
              {selectedOrder.order_status === 'new' && (
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => updateStatus(selectedOrder.id, 'cancelled')}
                >
                  <X className="h-4 w-4" /> Cancel Order
                </Button>
              )}

              {/* Customer Info */}
              <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
                <h3 className="font-semibold text-sm text-gray-500 uppercase tracking-wider">Customer</h3>
                <p className="font-semibold text-gray-900">{selectedOrder.customer_name}</p>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="h-3.5 w-3.5" />
                  {selectedOrder.customer_phone}
                </div>
                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <MapPin className="h-3.5 w-3.5 mt-0.5" />
                  <span>{selectedOrder.customer_address}</span>
                </div>
                {selectedOrder.customer_landmark && (
                  <p className="text-sm text-gray-500 ml-5">Landmark: {selectedOrder.customer_landmark}</p>
                )}
              </div>

              {/* Items */}
              <div>
                <h3 className="font-semibold text-sm text-gray-500 uppercase tracking-wider mb-3">Items</h3>
                <div className="divide-y divide-gray-100">
                  {orderItems.map((item) => (
                    <div key={item.id} className="flex justify-between py-2.5 text-sm">
                      <span className="text-gray-700">
                        {item.item_name} <span className="text-gray-400">×{item.quantity}</span>
                      </span>
                      <span className="font-medium">{formatPrice(item.total_price)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="border-t border-gray-100 pt-4 space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Delivery Charge</span>
                  <span className="font-medium">{formatPrice(selectedOrder.delivery_charge)}</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-gray-100">
                  <span className="font-bold text-gray-900">Total</span>
                  <span className="text-2xl font-bold text-brand-600">{formatPrice(selectedOrder.total_amount)}</span>
                </div>
              </div>

              {/* Payment */}
              <div className="flex items-center justify-between bg-gray-50 rounded-2xl p-4">
                <div>
                  <p className="font-medium text-gray-900">
                    {selectedOrder.payment_method === 'cod' ? 'Cash on Delivery' : 'UPI'}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Status: <span className="capitalize font-medium">{selectedOrder.payment_status}</span>
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-2xl text-xs font-bold uppercase tracking-wider ${
                  selectedOrder.payment_status === 'paid'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-amber-100 text-amber-700'
                }`}>
                  {selectedOrder.payment_status === 'paid' ? 'Paid' : 'Pending'}
                </span>
              </div>
            </div>
          ) : (
            <div className="card-static p-12 text-center">
              <ClipboardList className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p className="text-gray-500 font-medium">Select an order</p>
              <p className="text-sm text-gray-400 mt-0.5">Click on an order from the list to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
