import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase-server';
import { calculateDistance } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const { latitude, longitude } = await request.json();

    if (!latitude || !longitude) {
      return NextResponse.json(
        { allowed: false, distance_km: 0, max_radius_km: 0, message: 'Location data required.' },
        { status: 400 }
      );
    }

    const supabase = await createAdminClient();

    // Fetch kitchen location settings
    const { data: settings, error } = await supabase
      .from('settings')
      .select('key, value')
      .in('key', ['kitchen_latitude', 'kitchen_longitude', 'delivery_radius_km']);

    if (error || !settings) {
      // Defaults
      const kitchenLat = 21.8833;
      const kitchenLng = 88.1833;
      const maxRadiusKm = 10;

      const distanceKm = calculateDistance(
        latitude, longitude,
        kitchenLat, kitchenLng
      );

      const allowed = distanceKm <= maxRadiusKm;

      return NextResponse.json({
        allowed,
        distance_km: Math.round(distanceKm * 100) / 100,
        max_radius_km: maxRadiusKm,
        message: allowed
          ? `You are ${Math.round(distanceKm * 100) / 100} km away — within delivery range`
          : `Sorry, we only deliver within ${maxRadiusKm} km. You are ${Math.round(distanceKm * 100) / 100} km away.`,
      });
    }

    const settingMap: Record<string, string> = {};
    settings.forEach((s) => { settingMap[s.key] = s.value; });

    const kitchenLat = parseFloat(settingMap.kitchen_latitude || '21.8833');
    const kitchenLng = parseFloat(settingMap.kitchen_longitude || '88.1833');
    const maxRadiusKm = parseFloat(settingMap.delivery_radius_km || '10');

    const distanceKm = calculateDistance(latitude, longitude, kitchenLat, kitchenLng);
    const allowed = distanceKm <= maxRadiusKm;

    return NextResponse.json({
      allowed,
      distance_km: Math.round(distanceKm * 100) / 100,
      max_radius_km: maxRadiusKm,
      message: allowed
        ? `You are ${Math.round(distanceKm * 100) / 100} km away — within delivery range`
        : `Sorry, we only deliver within ${maxRadiusKm} km. You are ${Math.round(distanceKm * 100) / 100} km away.`,
    });
  } catch (err) {
    return NextResponse.json(
      { allowed: true, distance_km: 0, max_radius_km: 10, message: 'Location check unavailable. Ordering allowed.' },
      { status: 200 }
    );
  }
}
