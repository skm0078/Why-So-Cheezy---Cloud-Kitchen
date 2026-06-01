-- ═══════════════════════════════════════════════════════
-- Kakdwip Cloud Kitchen — SEED DATA
-- Copy this entire file and paste it into Supabase SQL Editor
-- Then click RUN. This inserts sample data directly into your database.
-- ═══════════════════════════════════════════════════════

-- Categories
INSERT INTO categories (id, name, slug, display_order) VALUES
  ('cat-pizza', 'Pizza', 'pizza', 1),
  ('cat-biryani', 'Biryani', 'biryani', 2),
  ('cat-meals', 'Meals', 'meals', 3),
  ('cat-starters', 'Starters', 'starters', 4),
  ('cat-beverages', 'Beverages', 'beverages', 5),
  ('cat-combos', 'Combos', 'combos', 6)
ON CONFLICT (id) DO NOTHING;

-- Menu Items: 6 Pizzas (3 Veg, 3 Non-Veg) + more
INSERT INTO menu_items (id, category_id, name, description, price, is_available, stock_quantity) VALUES

-- 🍕 PIZZA — VEG (3)
('item-margherita',    'cat-pizza', 'Margherita Pizza',    'Classic cheese pizza with fresh mozzarella, basil, and our signature tomato sauce on a hand-tossed crust.', 149, true, 20),
('item-farmhouse',     'cat-pizza', 'Farmhouse Pizza',     'Loaded with fresh onions, capsicum, mushrooms, sweet corn, and black olives with generous cheese.', 199, true, 15),
('item-paneer-tikka',  'cat-pizza', 'Paneer Tikka Pizza',  'Tandoori paneer tikka pieces with onion, capsicum, and spicy tikka sauce on a cheesy base.', 219, true, 15),

-- 🍕 PIZZA — NON-VEG (3)
('item-chicken-tikka',     'cat-pizza', 'Chicken Tikka Pizza',    'Tender chicken tikka pieces marinated in spices, with onion, capsicum, and mozzarella cheese.', 249, true, 18),
('item-pepperoni',         'cat-pizza', 'Pepperoni Pizza',        'Loaded with spicy pepperoni slices and extra mozzarella cheese on our house-made tomato sauce.', 269, true, 15),
('item-barbeque-chicken',  'cat-pizza', 'BBQ Chicken Pizza',      'Smoky barbeque chicken with caramelized onions, bell peppers, and a sweet & tangy BBQ sauce.', 289, true, 12),

-- 🍚 BIRYANI
('item-chicken-biryani', 'cat-biryani', 'Chicken Biryani', 'Fragrant basmati rice layered with tender chicken, caramelized onions, and aromatic biryani spices.', 179, true, 25),
('item-egg-biryani',     'cat-biryani', 'Egg Biryani',     'Flavorful basmati rice with boiled eggs, fried onions, and traditional spice blend.', 149, true, 20),
('item-veg-biryani',     'cat-biryani', 'Veg Biryani',     'Basmati rice with mixed vegetables, paneer, nuts, and aromatic spices. A royal treat!', 139, true, 20),

-- 🍛 MEALS
('item-fish-meal',     'cat-meals', 'Fish Meal',     'Bengali-style fish curry with steamed rice, dal, aloo bhaja, and salad.', 199, true, 15),
('item-chicken-meal',  'cat-meals', 'Chicken Meal',  'Chicken curry with rice, dal, vegetable side, and papad. A complete hearty meal.', 179, true, 20),
('item-veg-thali',     'cat-meals', 'Veg Thali',     'Assorted veg curries, dal, rice, roti, pickle, and sweet. A wholesome vegetarian feast.', 149, true, 20),

-- 🥟 STARTERS
('item-chicken-lollipop', 'cat-starters', 'Chicken Lollipop', 'Crispy fried chicken lollipops tossed in spicy schezwan sauce. 6 pieces.', 159, true, 18),
('item-paneer-chilli',    'cat-starters', 'Chilli Paneer',    'Soft paneer cubes wok-tossed with bell peppers, onions, and spicy soy sauce.', 149, true, 15),
('item-french-fries',     'cat-starters', 'French Fries',     'Crispy golden fries seasoned with herbs and served with ketchup.', 79, true, 30),

-- 🥤 BEVERAGES
('item-sweet-lassi',   'cat-beverages', 'Sweet Lassi',   'Chilled yogurt-based drink with a hint of cardamom and saffron.', 49, true, 30),
('item-mango-shake',   'cat-beverages', 'Mango Shake',   'Thick and creamy mango milkshake made with fresh alphonso mangoes.', 69, true, 20),
('item-masala-chai',   'cat-beverages', 'Masala Chai',   'Authentic Indian spiced tea with ginger, cardamom, and cinnamon.', 29, true, 40),

-- 🎯 COMBOS
('item-pizza-combo',   'cat-combos', 'Pizza Combo',   'Any veg pizza + French fries + a drink. Best value deal!', 299, true, 10),
('item-biryani-combo', 'cat-combos', 'Biryani Combo', 'Chicken Biryani + Raita + Gulab Jamun. A complete meal deal.', 269, true, 10)
ON CONFLICT (id) DO NOTHING;

-- Settings
INSERT INTO settings (key, value) VALUES
  ('kitchen_name', 'Why So Cheezy!'),
  ('kitchen_logo', ''),
  ('whatsapp_number', '919999999999'),
  ('upi_id', 'kakdwipkitchen@upi'),
  ('upi_qr_code', ''),
  ('opening_hours', '10:00 AM — 10:00 PM'),
  ('delivery_radius_km', '10'),
  ('delivery_charge', '20'),
  ('kitchen_latitude', '21.8833'),
  ('kitchen_longitude', '88.1833')
ON CONFLICT (key) DO NOTHING;

-- ═══════════════════════════════════════════════════════
-- DONE! Your database now has sample data.
-- Go to /admin/menu to view and edit items.
-- Go to /admin/settings to configure your kitchen.
-- ═══════════════════════════════════════════════════════
