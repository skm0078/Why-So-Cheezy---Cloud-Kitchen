-- ============================================================
-- Kakdwip Cloud Kitchen — Supabase Schema
-- Run this in Supabase SQL Editor
-- ============================================================

-- 1. Admins
CREATE TABLE admins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Categories
-- NOTE: id is TEXT, not UUID, so seed data can use human-readable IDs (e.g. 'cat-pizza')
CREATE TABLE categories (
  id TEXT DEFAULT gen_random_uuid()::text PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Menu Items
-- NOTE: id and category_id are TEXT (not UUID) to match human-readable seed IDs
CREATE TABLE menu_items (
  id TEXT DEFAULT gen_random_uuid()::text PRIMARY KEY,
  category_id TEXT REFERENCES categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  image TEXT,
  price DECIMAL(10,2) NOT NULL,
  is_available BOOLEAN DEFAULT true,
  stock_quantity INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Customers
CREATE TABLE customers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  phone TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  total_orders INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Orders
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,
  customer_id UUID REFERENCES customers(id),
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_address TEXT NOT NULL,
  customer_landmark TEXT,
  delivery_charge DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(10,2) NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cod', 'upi')),
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
  order_status TEXT DEFAULT 'new' CHECK (order_status IN ('new', 'accepted', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Order Items
CREATE TABLE order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id TEXT REFERENCES menu_items(id),
  item_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL
);

-- 7. Payments
CREATE TABLE payments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id),
  amount DECIMAL(10,2) NOT NULL,
  method TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  transaction_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Settings
CREATE TABLE settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_menu_items_category ON menu_items(category_id);
CREATE INDEX idx_menu_items_available ON menu_items(is_available);
CREATE INDEX idx_orders_phone ON orders(customer_phone);
CREATE INDEX idx_orders_status ON orders(order_status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
CREATE INDEX idx_order_items_order ON order_items(order_id);

-- Insert default settings
INSERT INTO settings (key, value) VALUES
  ('kitchen_name', 'Why So Cheezy!'),
  ('kitchen_logo', ''),
  ('whatsapp_number', ''),
  ('upi_id', ''),
  ('upi_qr_code', ''),
  ('opening_hours', '10:00 AM - 10:00 PM'),
  ('delivery_radius_km', '10'),
  ('delivery_charge', '20'),
  ('kitchen_latitude', '21.8833'),
  ('kitchen_longitude', '88.1833')
ON CONFLICT (key) DO NOTHING;

-- Enable Row Level Security
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- RLS: Public read access
CREATE POLICY "Public can read categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public can read menu items" ON menu_items FOR SELECT USING (true);
CREATE POLICY "Public can read settings" ON settings FOR SELECT USING (true);

-- RLS: Admin write access (anon allowed since this is a single-kitchen app)
CREATE POLICY "Admin can insert categories" ON categories FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin can update categories" ON categories FOR UPDATE USING (true);
CREATE POLICY "Admin can delete categories" ON categories FOR DELETE USING (true);

CREATE POLICY "Admin can insert menu items" ON menu_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin can update menu items" ON menu_items FOR UPDATE USING (true);
CREATE POLICY "Admin can delete menu items" ON menu_items FOR DELETE USING (true);

CREATE POLICY "Admin can insert settings" ON settings FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin can update settings" ON settings FOR UPDATE USING (true);
CREATE POLICY "Admin can delete settings" ON settings FOR DELETE USING (true);
