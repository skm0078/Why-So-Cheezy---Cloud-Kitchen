'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import type { Order, OrderItem } from '@/lib/types';
import { formatPrice, formatDate, getStatusInfo, buildWhatsAppUrl } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  CheckCircle,
  MessageCircle,
  Home,
  ArrowLeft,
  MapPin,
  Phone,
  CreditCard,
  ShoppingBag,
  Clock,
  Printer,
  UtensilsCrossed,
  Loader2,
} from 'lucide-react';

const statusSteps = [
  { key: 'new', label: 'Order Placed', icon: ShoppingBag },
  { key: 'accepted', label: 'Accepted', icon: CheckCircle },
  { key: 'preparing', label: 'Preparing', icon: UtensilsCrossed },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: MapPin },
  { key: 'delivered', label: 'Delivered', icon: Home },
];

export default function OrderTrackingPage() {
  const params = useParams();
  const router = useRouter();
  const orderNumber = params.orderNumber as string;
  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState('');

  useEffect(() => {
    async function loadOrder() {
      const { data: orderData } = await supabase
        .from('orders')
        .select('*')
        .eq('order_number', orderNumber)
        .single();

      if (orderData) {
        setOrder(orderData);
        const { data: itemsData } = await supabase
          .from('order_items')
          .select('*')
          .eq('order_id', orderData.id);
        if (itemsData) setItems(itemsData);
      }

      const { data: settingsData } = await supabase
        .from('settings')
        .select('value')
        .eq('key', 'whatsapp_number')
        .single();
      if (settingsData) setWhatsappNumber(settingsData.value);

      setLoading(false);
    }
    loadOrder();

    const channel = supabase
      .channel('order-updates')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `order_number=eq.${orderNumber}` },
        (payload) => setOrder(payload.new as Order)
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [orderNumber]);

  const handlePrint = () => window.print();

  // ── Loading ──────────────────────────────────────────
  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-6">
        <Skeleton className="h-8 w-48 mb-4" />
        <Skeleton className="h-64 mb-4" />
        <Skeleton className="h-32 mb-4" />
        <Skeleton className="h-24" />
      </div>
    );
  }

  // ── Not Found ───────────────────────────────────────
  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-fadeIn">
        <div className="h-16 w-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
          <ShoppingBag className="h-8 w-8 text-gray-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Order not found</h2>
        <p className="text-gray-500 mb-6">We couldn&apos;t find an order with this number.</p>
        <Link href="/">
          <Button variant="outline">Go Home</Button>
        </Link>
      </div>
    );
  }

  const currentStepIndex = statusSteps.findIndex((s) => s.key === order.order_status);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-fadeIn">
      {/* ── Print Styles ─────────────────────────────── */}
      <style jsx global>{`
        @media print {
          header, footer, .no-print { display: none !important; }
          body { background: white !important; }
          .print-only { display: block !important; }
        }
        .print-only { display: none; }
      `}</style>

      {/* ── Back Button ──────────────────────────────── */}
      <button
        onClick={() => router.push('/')}
        className="no-print flex items-center gap-1.5 text-sm text-gray-500 mb-4 hover:text-gray-700 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Menu
      </button>

      {/* ── Status Header ────────────────────────────── */}
      <div className="card-static p-6 mb-4 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-brand-500/5 to-transparent rounded-full -mr-10 -mt-10" />
        <div className="flex items-start justify-between mb-6 relative">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Order {order.order_number}
            </h1>
            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
              <Clock className="h-3.5 w-3.5" />
              {formatDate(order.created_at)}
            </div>
          </div>
          <span
            className={`px-3.5 py-1.5 rounded-2xl text-sm font-bold shadow-sm ${getStatusInfo(order.order_status).color}`}
          >
            {getStatusInfo(order.order_status).label}
          </span>
        </div>

        {/* ── Premium Timeline ────────────────────────── */}
        <div className="relative">
          {/* Desktop Timeline */}
          <div className="hidden sm:flex items-center">
            {statusSteps.map((step, idx) => {
              const StepIcon = step.icon;
              const isComplete = idx <= currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              return (
                <div key={step.key} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div
                      className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                        isComplete
                          ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                          : 'bg-gray-100 text-gray-300'
                      } ${isCurrent ? 'ring-4 ring-brand-200 scale-110' : ''}`}
                    >
                      <StepIcon className="h-5 w-5" />
                    </div>
                    <span
                      className={`text-[10px] font-semibold mt-1.5 text-center leading-tight max-w-[70px] ${
                        isComplete ? 'text-gray-900' : 'text-gray-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {idx < statusSteps.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-3 rounded-full transition-all duration-500 ${
                        idx < currentStepIndex ? 'bg-brand-500' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Mobile Timeline */}
          <div className="sm:hidden space-y-4">
            {statusSteps.map((step, idx) => {
              const StepIcon = step.icon;
              const isComplete = idx <= currentStepIndex;
              const isCurrent = idx === currentStepIndex;
              return (
                <div key={step.key} className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`h-9 w-9 rounded-xl flex items-center justify-center transition-all ${
                        isComplete
                          ? 'bg-brand-600 text-white shadow-md shadow-brand-600/25'
                          : 'bg-gray-100 text-gray-300'
                      } ${isCurrent ? 'ring-2 ring-brand-200 scale-110' : ''}`}
                    >
                      <StepIcon className="h-4 w-4" />
                    </div>
                    {idx < statusSteps.length - 1 && (
                      <div
                        className={`w-0.5 h-6 my-1 ${
                          idx < currentStepIndex ? 'bg-brand-500' : 'bg-gray-200'
                        }`}
                      />
                    )}
                  </div>
                  <div className="pt-1.5">
                    <p
                      className={`text-sm font-semibold ${
                        isComplete ? 'text-gray-900' : 'text-gray-400'
                      }`}
                    >
                      {step.label}
                    </p>
                    {isCurrent && order.order_status === 'preparing' && (
                      <p className="text-xs text-brand-600 font-medium mt-0.5">
                        Your food is being prepared
                      </p>
                    )}
                    {isCurrent && order.order_status === 'out_for_delivery' && (
                      <p className="text-xs text-brand-600 font-medium mt-0.5">
                        Your food is on its way!
                      </p>
                    )}
                    {isCurrent && order.order_status === 'delivered' && (
                      <p className="text-xs text-green-600 font-medium mt-0.5">
                        Enjoy your meal! 🎉
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {order.order_status === 'delivered' && (
          <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100 text-center animate-fadeIn">
            <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-1" />
            <p className="font-bold text-green-700">Delivered Successfully!</p>
            <p className="text-sm text-green-600">Thank you for ordering. Enjoy your meal! 🎉</p>
          </div>
        )}
      </div>

      {/* ── Invoice Card ──────────────────────────────── */}
      <div className="card-static p-5 mb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-900 flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-brand-600" />
            Items Ordered
          </h2>
          <button
            onClick={handlePrint}
            className="no-print text-xs font-medium text-gray-400 hover:text-gray-600 flex items-center gap-1 transition-colors"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between py-2.5">
              <div className="flex-1">
                <span className="font-medium text-gray-900">{item.item_name}</span>
                <span className="text-gray-400 ml-1">×{item.quantity}</span>
              </div>
              <span className="font-medium text-gray-900">{formatPrice(item.total_price)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-100 mt-3 pt-4 space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Subtotal</span>
            <span className="font-medium">{formatPrice(items.reduce((s, i) => s + i.total_price, 0))}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Delivery Charge</span>
            <span className="font-medium">{formatPrice(order.delivery_charge)}</span>
          </div>
          <div className="flex justify-between items-baseline pt-2 border-t border-gray-100">
            <span className="font-bold text-gray-900">Total</span>
            <span className="text-2xl font-bold text-brand-600">{formatPrice(order.total_amount)}</span>
          </div>
        </div>
      </div>

      {/* ── Delivery Info ─────────────────────────────── */}
      <div className="card-static p-5 mb-4 space-y-3">
        <h2 className="font-bold text-gray-900 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-brand-600" />
          Delivery Address
        </h2>
        <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
          <p className="text-sm text-gray-700 leading-relaxed">{order.customer_address}</p>
          {order.customer_landmark && (
            <p className="text-sm text-gray-500">
              <span className="font-medium">Landmark:</span> {order.customer_landmark}
            </p>
          )}
          <div className="flex items-center gap-2 text-sm text-gray-500 pt-1">
            <Phone className="h-3.5 w-3.5" />
            {order.customer_phone}
          </div>
        </div>
      </div>

      {/* ── Payment Info ──────────────────────────────── */}
      <div className="card-static p-5 mb-6 space-y-3">
        <h2 className="font-bold text-gray-900 flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-brand-600" />
          Payment
        </h2>
        <div className="flex items-center justify-between bg-gray-50 rounded-2xl p-4">
          <div>
            <p className="font-medium text-gray-900">
              {order.payment_method === 'cod' ? 'Cash on Delivery' : 'UPI'}
            </p>
            <p className="text-sm text-gray-500">Payment Status</p>
          </div>
          <span
            className={`px-3 py-1.5 rounded-2xl text-xs font-bold uppercase tracking-wider ${
              order.payment_status === 'paid'
                ? 'bg-green-100 text-green-700'
                : 'bg-amber-100 text-amber-700'
            }`}
          >
            {order.payment_status === 'paid' ? 'Paid' : 'Pending'}
          </span>
        </div>
      </div>

      {/* ── Actions ───────────────────────────────────── */}
      <div className="no-print flex flex-col gap-3">
        {order.order_status !== 'delivered' && (
          <Link
            href={buildWhatsAppUrl(
              whatsappNumber || '919999999999',
              `Hi! I have a question about my order ${order.order_number} from Why So Cheezy!`
            )}
            target="_blank"
          >
            <Button
              variant="outline"
              size="lg"
              className="w-full border-green-200 text-green-700 hover:bg-green-50 hover:border-green-300"
            >
              <MessageCircle className="h-5 w-5 text-green-500" />
              Contact on WhatsApp
            </Button>
          </Link>
        )}
        <Link href="/">
          <Button size="lg" className="w-full shadow-lg shadow-brand-600/25">
            <Home className="h-4 w-4" />
            Back to Menu
          </Button>
        </Link>
      </div>

      {/* ── Print Section ─────────────────────────────── */}
      <div className="print-only p-8">
        <h1 className="text-2xl font-bold mb-1">Why So Cheezy!</h1>
        <p className="text-gray-500 mb-6">Order {order.order_number}</p>
        <div className="border-t border-gray-300 pt-4">
          {items.map((item) => (
            <div key={item.id} className="flex justify-between py-1">
              <span>{item.item_name} ×{item.quantity}</span>
              <span>{formatPrice(item.total_price)}</span>
            </div>
          ))}
          <div className="border-t border-gray-300 mt-4 pt-4">
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>{formatPrice(order.total_amount)}</span>
            </div>
          </div>
        </div>
        <p className="text-sm text-gray-500 mt-8">
          {order.customer_name} | {order.customer_phone} | {order.customer_address}
        </p>
      </div>
    </div>
  );
}
