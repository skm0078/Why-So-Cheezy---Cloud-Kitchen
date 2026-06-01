'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { ClipboardList, IndianRupee, Clock, TrendingUp, Store, Settings, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface DashboardStats {
  todayOrders: number;
  todayRevenue: number;
  pendingOrders: number;
  totalOrders: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    todayOrders: 0,
    todayRevenue: 0,
    pendingOrders: 0,
    totalOrders: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const [todayRes, pendingRes, totalRes] = await Promise.all([
        supabase.from('orders').select('total_amount').gte('created_at', today.toISOString()),
        supabase
          .from('orders')
          .select('id', { count: 'exact', head: true })
          .in('order_status', ['new', 'accepted', 'preparing', 'out_for_delivery']),
        supabase.from('orders').select('id', { count: 'exact', head: true }),
      ]);

      setStats({
        todayOrders: todayRes.data?.length || 0,
        todayRevenue: todayRes.data?.reduce((sum, o) => sum + (o.total_amount || 0), 0) || 0,
        pendingOrders: pendingRes.count || 0,
        totalOrders: totalRes.count || 0,
      });
      setLoading(false);
    }
    loadStats();
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const cards = [
    {
      label: "Today's Orders",
      value: stats.todayOrders,
      icon: ClipboardList,
      gradient: 'from-blue-500 to-blue-600',
      shadow: 'shadow-blue-500/20',
      href: '/admin/orders',
    },
    {
      label: "Today's Revenue",
      value: formatPrice(stats.todayRevenue),
      icon: IndianRupee,
      gradient: 'from-green-500 to-emerald-600',
      shadow: 'shadow-green-500/20',
      href: '/admin/orders',
    },
    {
      label: 'Pending Orders',
      value: stats.pendingOrders,
      icon: Clock,
      gradient: 'from-brand-500 to-brand-600',
      shadow: 'shadow-brand-500/20',
      href: '/admin/orders',
    },
    {
      label: 'Total Orders',
      value: stats.totalOrders,
      icon: TrendingUp,
      gradient: 'from-purple-500 to-purple-600',
      shadow: 'shadow-purple-500/20',
      href: '/admin/orders',
    },
  ];

  if (loading) {
    return (
      <div>
        <Skeleton className="h-9 w-48 mb-6" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card-static p-5">
              <Skeleton className="h-10 w-10 rounded-2xl mb-4" />
              <Skeleton className="h-8 w-24 mb-2" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      {/* ── Header ───────────────────────────────────── */}
      <div className="flex items-center gap-3 mb-8">
        <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-600/20">
          <Store className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500">Welcome back! Here&apos;s your kitchen at a glance.</p>
        </div>
      </div>

      {/* ── Stats Grid ───────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="card-static p-5 group hover:shadow-lg transition-all duration-300 animate-slideUp"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${card.gradient} flex items-center justify-center mb-4 shadow-lg ${card.shadow} group-hover:scale-110 transition-transform`}>
                <Icon className="h-5 w-5 text-white" />
              </div>
              <p className="text-2xl font-bold text-gray-900 mb-0.5">
                {typeof card.value === 'number' ? card.value : card.value}
              </p>
              <p className="text-sm text-gray-500">{card.label}</p>
            </Link>
          );
        })}
      </div>

      {/* ── Quick Actions ────────────────────────────── */}
      <div className="card-static p-6 animate-slideUp">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-900">Quick Actions</h2>
          <Link
            href="/admin/orders"
            className="text-sm font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1 transition-colors"
          >
            View All <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              href: '/admin/orders',
              label: 'Manage Orders',
              desc: 'Accept, prepare, and deliver orders',
              gradient: 'from-brand-50 to-brand-100/50',
              icon: ClipboardList,
            },
            {
              href: '/admin/menu',
              label: 'Update Menu',
              desc: 'Add items, change prices, toggle availability',
              gradient: 'from-amber-50 to-amber-100/50',
              icon: Store,
            },
            {
              href: '/admin/settings',
              label: 'Kitchen Settings',
              desc: 'Hours, delivery radius, UPI, WhatsApp',
              gradient: 'from-blue-50 to-blue-100/50',
              icon: Settings,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`p-4 rounded-2xl bg-gradient-to-br ${item.gradient} border border-transparent hover:border-brand-200 transition-all group`}
              >
                <Icon className="h-5 w-5 text-brand-600 mb-3" />
                <p className="font-semibold text-gray-900 group-hover:text-brand-700 transition-colors">
                  {item.label}
                </p>
                <p className="text-sm text-gray-500 mt-0.5">{item.desc}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
