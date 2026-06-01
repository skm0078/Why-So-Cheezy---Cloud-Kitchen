'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/cart-context';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { formatPrice } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/ui/toast';
import type { CheckoutForm, KitchenSettings, LocationResult } from '@/lib/types';
import { ArrowLeft, MapPin, CreditCard, Smartphone, QrCode, CheckCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function CheckoutPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { items, foodTotal, deliveryCharge, totalAmount, clearCart, setDeliveryCharge } = useCart();
  const [locationStatus, setLocationStatus] = useState<LocationResult | null>(null);
  const [checkingLocation, setCheckingLocation] = useState(true);
  const [settings, setSettings] = useState<KitchenSettings | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState<'location' | 'form' | 'payment'>('location');
  const [form, setForm] = useState<CheckoutForm>({
    name: '',
    phone: '',
    address: '',
    landmark: '',
    payment_method: 'cod',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutForm, string>>>({});

  const loadSettings = useCallback(async () => {
    const { data } = await supabase.from('settings').select('*');
    if (data) {
      const s: Record<string, string> = {};
      data.forEach((row) => { s[row.key] = row.value; });
      const ks: KitchenSettings = {
        kitchen_name: s.kitchen_name || 'Why So Cheezy!',
        kitchen_logo: s.kitchen_logo || null,
        whatsapp_number: s.whatsapp_number || '',
        upi_id: s.upi_id || '',
        upi_qr_code: s.upi_qr_code || null,
        opening_hours: s.opening_hours || '10:00 AM - 10:00 PM',
        delivery_radius_km: parseFloat(s.delivery_radius_km || '10'),
        delivery_charge: parseFloat(s.delivery_charge || '20'),
        kitchen_latitude: parseFloat(s.kitchen_latitude || '21.8833'),
        kitchen_longitude: parseFloat(s.kitchen_longitude || '88.1833'),
      };
      setSettings(ks);
      setDeliveryCharge(ks.delivery_charge);
    }
  }, [setDeliveryCharge]);

  const checkLocation = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const res = await fetch('/api/check-location', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
              }),
            });
            const result = await res.json();
            setLocationStatus(result);
          } catch {
            setLocationStatus({
              allowed: true, distance_km: 0, max_radius_km: 10,
              message: 'Delivery available to your area',
            });
          }
          setCheckingLocation(false);
          setStep('form');
        },
        () => {
          setLocationStatus({
            allowed: true, distance_km: 0, max_radius_km: 10,
            message: 'Delivery available (location access denied).',
          });
          setCheckingLocation(false);
          setStep('form');
        },
        { timeout: 10000 }
      );
    } else {
      setLocationStatus({
        allowed: true, distance_km: 0, max_radius_km: 10,
        message: 'Delivery available to your area.',
      });
      setCheckingLocation(false);
      setStep('form');
    }
  }, []);

  useEffect(() => {
    loadSettings();
    checkLocation();
  }, [loadSettings, checkLocation]);

  useEffect(() => {
    if (!submitting && items.length === 0) router.push('/cart');
  }, [items, submitting, router]);

  const validate = (): boolean => {
    const newErrors: typeof errors = {};
    if (!form.name.trim()) newErrors.name = 'Name is required';
    if (!form.phone.trim()) newErrors.phone = 'Phone number is required';
    else if (!/^[0-9]{10,15}$/.test(form.phone.replace(/[^0-9]/g, '')))
      newErrors.phone = 'Enter a valid phone number';
    if (!form.address.trim()) newErrors.address = 'Delivery address is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !settings) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          form,
          items: items.map((i) => ({
            menu_item_id: i.menuItem.id,
            item_name: i.menuItem.name,
            quantity: i.quantity,
            unit_price: i.menuItem.price,
          })),
          delivery_charge: deliveryCharge,
          total_amount: totalAmount,
          settings,
        }),
      });

      const order = await res.json();
      if (!res.ok) throw new Error(order.error || 'Failed to create order');

      clearCart();
      toast('Order placed successfully! 🎉', 'success');
      router.push(`/orders/${order.order_number}`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to place order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 animate-fadeIn">
      {/* ── Back + Title ─────────────────────────────── */}
      <div className="flex items-center gap-3 mb-8">
        <Link
          href="/cart"
          className="h-9 w-9 rounded-xl border border-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:border-gray-300 transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Checkout</h1>
          <p className="text-sm text-gray-500">Complete your order</p>
        </div>
      </div>

      {/* ── Steps Indicator ──────────────────────────── */}
      <div className="flex items-center gap-2 mb-8">
        {['location', 'details', 'pay'].map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div
              className={`h-8 w-8 rounded-2xl flex items-center justify-center text-xs font-bold transition-all ${
                (step === 'location' && s === 'location') ||
                (step === 'form' && (s === 'location' || s === 'details')) ||
                (step === 'payment' && s !== 'pay')
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                  : step === 'payment' && s === 'pay'
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-600/30'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {(step !== 'location' && s === 'location') ||
              (step === 'payment' && s === 'details')
                ? <CheckCircle className="h-4 w-4" />
                : i + 1}
            </div>
            <span
              className={`text-xs font-medium hidden sm:block ${
                (step === 'location' && s === 'location') ||
                (step === 'form' && (s === 'location' || s === 'details')) ||
                (step === 'payment')
                  ? 'text-gray-900'
                  : 'text-gray-400'
              }`}
            >
              {s === 'location' ? 'Location' : s === 'details' ? 'Details' : 'Payment'}
            </span>
            {i < 2 && <div className="flex-1 h-px bg-gray-200" />}
          </div>
        ))}
      </div>

      {/* ── Location Status ──────────────────────────── */}
      {checkingLocation ? (
        <div className="card-static p-5 mb-6 flex items-center gap-3 animate-fadeIn">
          <div className="h-10 w-10 rounded-2xl bg-brand-100 flex items-center justify-center">
            <MapPin className="h-5 w-5 text-brand-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900">Checking delivery availability...</p>
            <p className="text-sm text-gray-500">We need your location to confirm delivery</p>
          </div>
          <div className="ml-auto">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-brand-500 border-t-transparent" />
          </div>
        </div>
      ) : !locationStatus?.allowed ? (
        <div className="card-static p-6 text-center animate-fadeIn">
          <div className="h-14 w-14 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="h-7 w-7 text-red-500" />
          </div>
          <h3 className="font-bold text-gray-900 mb-1">Delivery Unavailable</h3>
          <p className="text-sm text-gray-500 mb-4">{locationStatus?.message}</p>
          <Link href="/">
            <Button variant="outline">Browse Menu</Button>
          </Link>
        </div>
      ) : (
        <div className="card-static p-4 mb-6 flex items-center gap-3 animate-slideDown">
          <div className="h-10 w-10 rounded-2xl bg-green-100 flex items-center justify-center">
            <MapPin className="h-5 w-5 text-green-600" />
          </div>
          <div>
            <p className="font-medium text-green-700">Delivery Available</p>
            <p className="text-sm text-gray-500">
              {locationStatus?.distance_km > 0
                ? `You are ${locationStatus.distance_km} km away — within delivery range`
                : 'We can deliver to your area'}
            </p>
          </div>
          <CheckCircle className="h-5 w-5 text-green-500 ml-auto flex-shrink-0" />
        </div>
      )}

      {/* ── Checkout Form ────────────────────────────── */}
      {locationStatus?.allowed && !checkingLocation && (
        <form onSubmit={handleSubmit} className="space-y-5 animate-slideUp">
          {/* ── Delivery Details ──────────────────────── */}
          <section className="card-static p-5 space-y-4">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <span className="h-6 w-6 rounded-lg bg-brand-100 text-brand-600 flex items-center justify-center text-xs font-bold">1</span>
              Delivery Details
            </h2>
            <Input
              label="Full Name *"
              placeholder="Your name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={errors.name}
            />
            <Input
              label="Mobile Number *"
              placeholder="10-digit mobile number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              error={errors.phone}
              type="tel"
            />
            <Textarea
              label="Delivery Address *"
              placeholder="Full address with street, area, landmark"
              rows={3}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              error={errors.address}
            />
            <Input
              label="Landmark (optional)"
              placeholder="Nearby landmark"
              value={form.landmark}
              onChange={(e) => setForm({ ...form, landmark: e.target.value })}
            />
          </section>

          {/* ── Payment Method ────────────────────────── */}
          <section className="card-static p-5 space-y-3">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <span className="h-6 w-6 rounded-lg bg-brand-100 text-brand-600 flex items-center justify-center text-xs font-bold">2</span>
              Payment Method
            </h2>
            <label
              className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                form.payment_method === 'cod'
                  ? 'border-brand-500 bg-brand-50/50'
                  : 'border-gray-100 bg-gray-50/50 hover:border-gray-200'
              }`}
            >
              <input
                type="radio"
                name="payment_method"
                value="cod"
                checked={form.payment_method === 'cod'}
                onChange={() => setForm({ ...form, payment_method: 'cod' })}
                className="sr-only"
              />
              <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                form.payment_method === 'cod' ? 'border-brand-600' : 'border-gray-300'
              }`}>
                {form.payment_method === 'cod' && <div className="h-2.5 w-2.5 rounded-full bg-brand-600" />}
              </div>
              <Smartphone className={`h-6 w-6 ${form.payment_method === 'cod' ? 'text-brand-600' : 'text-gray-400'}`} />
              <div className="flex-1">
                <p className={`font-semibold ${form.payment_method === 'cod' ? 'text-brand-700' : 'text-gray-700'}`}>
                  Cash on Delivery
                </p>
                <p className="text-sm text-gray-500">Pay when you receive your food</p>
              </div>
              {form.payment_method === 'cod' && <CheckCircle className="h-5 w-5 text-brand-600" />}
            </label>

            <label
              className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                form.payment_method === 'upi'
                  ? 'border-brand-500 bg-brand-50/50'
                  : 'border-gray-100 bg-gray-50/50 hover:border-gray-200'
              }`}
            >
              <input
                type="radio"
                name="payment_method"
                value="upi"
                checked={form.payment_method === 'upi'}
                onChange={() => setForm({ ...form, payment_method: 'upi' })}
                className="sr-only"
              />
              <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                form.payment_method === 'upi' ? 'border-brand-600' : 'border-gray-300'
              }`}>
                {form.payment_method === 'upi' && <div className="h-2.5 w-2.5 rounded-full bg-brand-600" />}
              </div>
              <CreditCard className={`h-6 w-6 ${form.payment_method === 'upi' ? 'text-brand-600' : 'text-gray-400'}`} />
              <div className="flex-1">
                <p className={`font-semibold ${form.payment_method === 'upi' ? 'text-brand-700' : 'text-gray-700'}`}>
                  Pay Online (UPI)
                </p>
                <p className="text-sm text-gray-500">Pay now using any UPI app</p>
              </div>
              {form.payment_method === 'upi' && <CheckCircle className="h-5 w-5 text-brand-600" />}
            </label>

            {form.payment_method === 'upi' && settings?.upi_id && (
              <div className="bg-gradient-to-br from-brand-50 to-white rounded-2xl p-5 text-center animate-slideDown border border-brand-100">
                <QrCode className="h-8 w-8 text-brand-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-600 mb-1">Pay to UPI ID:</p>
                <p className="text-xl font-bold text-brand-700 font-mono tracking-wider mb-3">
                  {settings.upi_id}
                </p>
                {settings.upi_qr_code && (
                  <div className="bg-white p-3 rounded-2xl inline-block shadow-sm">
                    <img src={settings.upi_qr_code} alt="UPI QR" className="h-40 w-40 object-contain" />
                  </div>
                )}
                <p className="text-xs text-gray-400 mt-3">Scan with any UPI app to pay</p>
              </div>
            )}
          </section>

          {/* ── Order Notes ───────────────────────────── */}
          <section className="card-static p-5">
            <Textarea
              label="Order Notes (optional)"
              placeholder="Any special instructions? e.g., less spicy, extra onions..."
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </section>

          {/* ── Order Summary ─────────────────────────── */}
          <section className="card-static p-5 space-y-3">
            <h2 className="font-bold text-gray-900 mb-3">Order Summary</h2>
            <div className="divide-y divide-gray-100">
              {items.map(({ menuItem, quantity }) => (
                <div key={menuItem.id} className="flex justify-between text-sm py-2">
                  <span className="text-gray-700">
                    {menuItem.name} <span className="text-gray-400">×{quantity}</span>
                  </span>
                  <span className="font-medium text-gray-900">
                    {formatPrice(menuItem.price * quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-3 space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Food Total</span>
                <span className="font-medium">{formatPrice(foodTotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Delivery Charge</span>
                <span className="font-medium">{formatPrice(deliveryCharge)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-gray-100">
                <span className="text-gray-900 font-bold">Total</span>
                <span className="text-2xl font-bold text-brand-600">{formatPrice(totalAmount)}</span>
              </div>
            </div>
          </section>

          <Button
            type="submit"
            size="xl"
            className="w-full shadow-xl shadow-brand-600/25"
            loading={submitting}
            disabled={submitting}
          >
            {submitting
              ? 'Placing Your Order...'
              : `Place Order — ${formatPrice(totalAmount)}`}
          </Button>
        </form>
      )}
    </div>
  );
}
