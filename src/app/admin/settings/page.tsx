'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Save, Settings as SettingsIcon, Database } from 'lucide-react';
import { DEMO_SETTINGS } from '@/lib/seed-data';

interface SettingEntry {
  key: string;
  value: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    const { data } = await supabase.from('settings').select('*');
    if (data && data.length > 0) {
      const map: Record<string, string> = {};
      data.forEach((s) => { map[s.key] = s.value; });
      setSettings(map);
    } else {
      // Fall back to demo defaults
      setSettings({ ...DEMO_SETTINGS });
    }
    setLoading(false);
  }

  async function saveSettings() {
    setSaving(true);
    setSaved(false);

    const promises = Object.entries(settings).map(([key, value]) =>
      supabase.from('settings').upsert({ key, value }, { onConflict: 'key' })
    );

    await Promise.all(promises);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const updateSetting = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="animate-fadeIn">
        <div className="flex items-center gap-3 mb-8">
          <Skeleton className="h-10 w-10 rounded-2xl" />
          <div>
            <Skeleton className="h-7 w-48 mb-1" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <div className="card-static p-6 space-y-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const settingFields = [
    { key: 'kitchen_name', label: 'Kitchen Name', type: 'text' },
    { key: 'whatsapp_number', label: 'WhatsApp Number (with country code)', type: 'text', placeholder: '919999999999' },
    { key: 'upi_id', label: 'UPI ID', type: 'text', placeholder: 'kitchen@upi' },
    { key: 'opening_hours', label: 'Opening Hours', type: 'text', placeholder: '10:00 AM - 10:00 PM' },
    { key: 'delivery_radius_km', label: 'Delivery Radius (KM)', type: 'number' },
    { key: 'delivery_charge', label: 'Delivery Charge (₹)', type: 'number' },
    { key: 'kitchen_latitude', label: 'Kitchen Latitude', type: 'text', placeholder: '21.8833' },
    { key: 'kitchen_longitude', label: 'Kitchen Longitude', type: 'text', placeholder: '88.1833' },
  ];

  return (
    <div className="animate-fadeIn">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <SettingsIcon className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
            <p className="text-sm text-gray-500">Configure your kitchen details</p>
          </div>
        </div>
        <Button onClick={saveSettings} loading={saving}>
          <Save className="h-4 w-4" />
          {saved ? 'Saved!' : 'Save'}
        </Button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        {settingFields.map((field) => (
          <div key={field.key}>
            <Input
              label={field.label}
              type={field.type}
              placeholder={field.placeholder}
              value={settings[field.key] || ''}
              onChange={(e) => updateSetting(field.key, e.target.value)}
            />
          </div>
        ))}

        {/* UPI QR Code */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">UPI QR Code URL (optional)</label>
          <input
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            placeholder="Paste public URL of QR code image"
            value={settings.upi_qr_code || ''}
            onChange={(e) => updateSetting('upi_qr_code', e.target.value)}
          />
          <p className="text-xs text-gray-400 mt-1">
            Upload a QR code image to a public URL and paste it here
          </p>
        </div>

        {/* Logo */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Kitchen Logo URL (optional)</label>
          <input
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            placeholder="Paste public URL of logo image"
            value={settings.kitchen_logo || ''}
            onChange={(e) => updateSetting('kitchen_logo', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
