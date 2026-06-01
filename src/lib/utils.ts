import { getDistance } from 'geolib';

/**
 * Calculate distance in KM between two coordinates using geolib.
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const distanceMeters = getDistance(
    { latitude: lat1, longitude: lon1 },
    { latitude: lat2, longitude: lon2 }
  );
  return Math.round((distanceMeters / 1000) * 100) / 100;
}

/**
 * Check if a location is within delivery range.
 */
export function isWithinDeliveryRange(
  customerLat: number,
  customerLng: number,
  kitchenLat: number,
  kitchenLng: number,
  maxRadiusKm: number
): boolean {
  const distance = calculateDistance(customerLat, customerLng, kitchenLat, kitchenLng);
  return distance <= maxRadiusKm;
}

/**
 * Generate a human-readable order number like #1042.
 */
export function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `#${timestamp}${random}`;
}

/**
 * Format price in INR.
 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format date for display.
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Get status display label and color class.
 */
export function getStatusInfo(status: string): { label: string; color: string } {
  const map: Record<string, { label: string; color: string }> = {
    new: { label: 'New', color: 'bg-blue-100 text-blue-800' },
    accepted: { label: 'Accepted', color: 'bg-indigo-100 text-indigo-800' },
    preparing: { label: 'Preparing', color: 'bg-yellow-100 text-yellow-800' },
    out_for_delivery: { label: 'Out for Delivery', color: 'bg-orange-100 text-orange-800' },
    delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800' },
    cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800' },
  };
  return map[status] ?? { label: status, color: 'bg-gray-100 text-gray-800' };
}

/**
 * Build WhatsApp message URL.
 */
export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleaned = phone.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}
