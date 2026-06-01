// ============================================================
// Kakdwip Cloud Kitchen — Seed Data
// ============================================================

export const DEMO_CATEGORIES = [
  { id: 'cat-pizza',    name: 'Pizza',     slug: 'pizza',    display_order: 1 },
  { id: 'cat-biryani',  name: 'Biryani',   slug: 'biryani',  display_order: 2 },
  { id: 'cat-meals',    name: 'Meals',     slug: 'meals',    display_order: 3 },
  { id: 'cat-starters', name: 'Starters',  slug: 'starters', display_order: 4 },
  { id: 'cat-beverages',name: 'Beverages', slug: 'beverages',display_order: 5 },
  { id: 'cat-combos',   name: 'Combos',    slug: 'combos',   display_order: 6 },
];

export const DEMO_MENU_ITEMS = [
  // ── Pizza (3 Veg + 3 Non-Veg) ──────────────
  { id: 'item-margherita',       category_id: 'cat-pizza', name: 'Margherita Pizza',    description: 'Classic cheese pizza with mozzarella and basil',             price: 149, is_available: true, stock_quantity: 20 },
  { id: 'item-farmhouse',        category_id: 'cat-pizza', name: 'Farmhouse Pizza',      description: 'Loaded with onions, capsicum, mushrooms, corn',           price: 199, is_available: true, stock_quantity: 15 },
  { id: 'item-paneer-tikka',     category_id: 'cat-pizza', name: 'Paneer Tikka Pizza',   description: 'Tandoori paneer with tikka sauce',                         price: 219, is_available: true, stock_quantity: 15 },
  { id: 'item-chicken-tikka',    category_id: 'cat-pizza', name: 'Chicken Tikka Pizza',  description: 'Chicken tikka with onion and capsicum',                    price: 249, is_available: true, stock_quantity: 18 },
  { id: 'item-pepperoni',        category_id: 'cat-pizza', name: 'Pepperoni Pizza',       description: 'Spicy pepperoni with extra cheese',                        price: 269, is_available: true, stock_quantity: 15 },
  { id: 'item-barbeque-chicken', category_id: 'cat-pizza', name: 'BBQ Chicken Pizza',     description: 'Smoky BBQ chicken with bell peppers',                      price: 289, is_available: true, stock_quantity: 12 },
  // ── Biryani ──────────────────────────────────
  { id: 'item-chicken-biryani',  category_id: 'cat-biryani', name: 'Chicken Biryani',    description: 'Fragrant basmati with tender chicken',                      price: 179, is_available: true, stock_quantity: 25 },
  { id: 'item-egg-biryani',      category_id: 'cat-biryani', name: 'Egg Biryani',        description: 'Basmati with boiled eggs and spices',                       price: 149, is_available: true, stock_quantity: 20 },
  { id: 'item-veg-biryani',      category_id: 'cat-biryani', name: 'Veg Biryani',        description: 'Mixed vegetables and paneer biryani',                       price: 139, is_available: true, stock_quantity: 20 },
  // ── Meals ────────────────────────────────────
  { id: 'item-fish-meal',        category_id: 'cat-meals', name: 'Fish Meal',            description: 'Fish curry with rice, dal, bhaja',                          price: 199, is_available: true, stock_quantity: 15 },
  { id: 'item-chicken-meal',     category_id: 'cat-meals', name: 'Chicken Meal',         description: 'Chicken curry with rice and dal',                          price: 179, is_available: true, stock_quantity: 20 },
  { id: 'item-veg-thali',        category_id: 'cat-meals', name: 'Veg Thali',            description: 'Assorted veg with rice and roti',                          price: 149, is_available: true, stock_quantity: 20 },
];

export const DEMO_SETTINGS: Record<string, string> = {
  kitchen_name: 'Why So Cheezy!',
  whatsapp_number: '919999999999',
  upi_id: 'kakdwipkitchen@upi',
  delivery_radius_km: '10',
  delivery_charge: '20',
  kitchen_latitude: '21.8833',
  kitchen_longitude: '88.1833',
  opening_hours: '10:00 AM - 10:00 PM',
};

export const DEMO_SETTINGS_ARRAY = Object.entries(DEMO_SETTINGS).map(([key, value]) => ({
  key,
  value,
}));
