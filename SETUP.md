# 🍽️ Kakdwip Cloud Kitchen — Setup Guide

## Prerequisites

- **Node.js** v18+ (you have v22.12.0 ✓)
- **npm** (you have 10.9.0 ✓)
- **Supabase** account — [create one here](https://supabase.com) (email: `chandranidas777@zohomail.in`)

---

## Step 1: Get Supabase Credentials

1. Go to [supabase.com](https://supabase.com) and sign up with `chandranidas777@zohomail.in`
2. Create a **new project**:
   - Name: `kakdwip-kitchen`
   - Database password: (save this somewhere)
   - Region: `Singapore` (closest to West Bengal)
   - Wait ~2 minutes for the project to spin up
3. Go to **Project Settings → API** in the Supabase dashboard
4. Copy these values:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **Project API Keys → anon public** (starts with `eyJ...`)
   - **Project API Keys → service_role** (starts with `eyJ...` — keep this secret!)

---

## Step 2: Configure Environment

1. Open `.env.local` in the project root
2. Fill in your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

---

## Step 3: Set Up the Database

1. In Supabase dashboard, go to **SQL Editor**
2. Open the file `src/lib/schema.sql` from this project
3. Copy all the SQL content
4. Paste into the SQL Editor and click **Run**
5. You should see "Success. No rows returned" for all tables

> This creates all 8 tables (admins, categories, menu_items, customers, orders, order_items, payments, settings) and inserts default settings.

---

## Step 4: Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Step 5: Configure Your Kitchen

Go to **/admin/settings** and fill in:

| Setting | Description | Example |
|---|---|---|
| Kitchen Name | Your business name | Kakdwip Kitchen |
| WhatsApp Number | With country code, no + | 919876543210 |
| UPI ID | UPI payment ID | kitchen@upi |
| Opening Hours | Display hours | 10:00 AM - 10:00 PM |
| Delivery Radius | Max delivery distance (km) | 10 |
| Delivery Charge | Delivery fee (₹) | 20 |
| Kitchen Latitude | GPS lat of your kitchen | 21.8833 |
| Kitchen Longitude | GPS lng of your kitchen | 88.1833 |

---

## Step 6: Add Your Menu

Go to **/admin/menu** and:

1. **Add categories** first (e.g., Biryani, Meals, Starters)
2. **Add items** under each category with name, description, price
3. Toggle availability as needed

---

## Step 7: Test the Flow

1. Open the website → see your menu
2. Add items to cart
3. Go to checkout (GPS will check location)
4. Place an order (COD or UPI)
5. Check **/admin/orders** — the new order appears
6. Click **Accept Order** → **Start Preparing** → **Out for Delivery** → **Mark Delivered**
7. Customer sees real-time updates on **/orders/[number]**

---

## Optional: Deploy to Vercel

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import the GitHub repository
4. Add the same environment variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY)
5. Deploy — done!

---

## File Structure

```
src/
├── app/                          # All pages (App Router)
│   ├── page.tsx                  # Home — menu & ordering
│   ├── cart/page.tsx             # Shopping cart
│   ├── checkout/page.tsx         # Checkout with GPS + payment
│   ├── orders/[orderNumber]      # Real-time order tracking
│   ├── order-history/            # Lookup orders by phone
│   └── admin/                    # Admin dashboard
│       ├── page.tsx              # Dashboard stats
│       ├── orders/               # Manage orders
│       ├── menu/                 # Menu CRUD
│       └── settings/             # Kitchen settings
├── components/                   # Reusable UI
├── context/                      # Cart state (persisted)
└── lib/                          # Types, utils, Supabase clients, schema.sql
```

## Need Help?

- Email: `chandranidas777@zohomail.in`
- For the database schema, refer to `src/lib/schema.sql`
