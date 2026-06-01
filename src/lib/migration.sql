-- ============================================================
-- Migration: Fix column types UUID → TEXT for app-level IDs
-- Run this ONLY if you already created tables with UUID columns
-- ============================================================

-- 1. Drop dependent FK first
ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_menu_item_id_fkey;

-- 2. Drop FK on menu_items.category_id → categories.id
ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS menu_items_category_id_fkey;

-- 3. Change column types (safe because no data exists yet)
ALTER TABLE categories ALTER COLUMN id DROP DEFAULT;
ALTER TABLE categories ALTER COLUMN id TYPE TEXT;

ALTER TABLE menu_items ALTER COLUMN id DROP DEFAULT;
ALTER TABLE menu_items ALTER COLUMN id TYPE TEXT;
ALTER TABLE menu_items ALTER COLUMN category_id TYPE TEXT;

-- 4. Set defaults so INSERT without explicit ID also works
ALTER TABLE categories ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
ALTER TABLE menu_items ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;

-- 5. Re-add foreign keys
ALTER TABLE menu_items ADD CONSTRAINT menu_items_category_id_fkey
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE;

ALTER TABLE order_items ALTER COLUMN menu_item_id TYPE TEXT;
ALTER TABLE order_items ADD CONSTRAINT order_items_menu_item_id_fkey
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id);

-- ═════════════════════════════════════════════════════════════
-- Migration: Add RLS policies for admin write operations
-- ═════════════════════════════════════════════════════════════

-- Read policies
DROP POLICY IF EXISTS "Public can read settings" ON settings;
CREATE POLICY "Public can read settings" ON settings FOR SELECT USING (true);

-- Categories write policies
DROP POLICY IF EXISTS "Admin can insert categories" ON categories;
CREATE POLICY "Admin can insert categories" ON categories FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can update categories" ON categories;
CREATE POLICY "Admin can update categories" ON categories FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Admin can delete categories" ON categories;
CREATE POLICY "Admin can delete categories" ON categories FOR DELETE USING (true);

-- Menu items write policies
DROP POLICY IF EXISTS "Admin can insert menu items" ON menu_items;
CREATE POLICY "Admin can insert menu items" ON menu_items FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can update menu items" ON menu_items;
CREATE POLICY "Admin can update menu items" ON menu_items FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Admin can delete menu items" ON menu_items;
CREATE POLICY "Admin can delete menu items" ON menu_items FOR DELETE USING (true);

-- Settings write policies
DROP POLICY IF EXISTS "Admin can insert settings" ON settings;
CREATE POLICY "Admin can insert settings" ON settings FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can update settings" ON settings;
CREATE POLICY "Admin can update settings" ON settings FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Admin can delete settings" ON settings;
CREATE POLICY "Admin can delete settings" ON settings FOR DELETE USING (true);
