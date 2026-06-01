// ============================================================
// Kakdwip Cloud Kitchen — Type Definitions
// ============================================================

export type OrderStatus =
  | 'new'
  | 'accepted'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'cod' | 'upi';
export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface Category {
  id: string;
  name: string;
  slug: string;
  display_order: number;
  created_at: string;
}

export interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  image: string | null;
  price: number;
  is_available: boolean;
  stock_quantity: number;
  created_at: string;
  // joined
  category_name?: string;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Customer {
  id: string;
  phone: string;
  name: string;
  total_orders: number;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_landmark: string | null;
  delivery_charge: number;
  total_amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  latitude: number | null;
  longitude: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string;
  item_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Payment {
  id: string;
  order_id: string;
  amount: number;
  method: string;
  status: string;
  transaction_id: string | null;
  created_at: string;
}

export interface Setting {
  id: string;
  key: string;
  value: string;
  updated_at: string;
}

export interface KitchenSettings {
  kitchen_name: string;
  kitchen_logo: string | null;
  whatsapp_number: string;
  upi_id: string;
  upi_qr_code: string | null;
  opening_hours: string;
  delivery_radius_km: number;
  delivery_charge: number;
  kitchen_latitude: number;
  kitchen_longitude: number;
}

export interface CheckoutForm {
  name: string;
  phone: string;
  address: string;
  landmark: string;
  payment_method: PaymentMethod;
  notes: string;
}

export interface LocationResult {
  allowed: boolean;
  distance_km: number;
  max_radius_km: number;
  message: string;
}
