# Food Delivery App

Full-stack React Native food delivery mobile app built with **Expo**, **TypeScript**, **Expo Router**, **Supabase**, **Zustand**, **TanStack Query**, and **Razorpay (Test Mode)**.

## Tech Stack

- **App & Routing:** Expo SDK 58, React Native, TypeScript, Expo Router
- **Backend & Realtime:** Supabase (Auth, Postgres, Row Level Security, Realtime)
- **State & Caching:** Zustand (cart state), TanStack Query (server data)
- **Payments:** Razorpay Test Mode Checkout + Cash on Delivery
- **Styling:** React Native `StyleSheet` governed by `skills/`

## Folder Structure

```text
app/
  (tabs)/
    index.tsx        # Home (location, search, categories, restaurants)
    orders.tsx       # User order history
    profile.tsx      # User profile, saved address, logout, admin entry
  restaurant/[id].tsx
  auth/
    login.tsx
    signup.tsx
  order/[id].tsx     # Live order tracking (Supabase Realtime)
  cart.tsx           # Cart items, free delivery progress, GST 5%, bill
  checkout.tsx       # Address form, Razorpay test checkout, Cash on Delivery
  search.tsx         # Debounced search grouped by Restaurants and Dishes
  admin.tsx          # Admin order management (advance order status)
components/          # Reusable UI components (one component per file)
lib/                 # Supabase client, queries, queryClient, useAuth hook
store/               # Zustand cart store
types/               # TypeScript models matching Supabase tables
skills/              # Design system, navigation, components, screen states
```

## Setup Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env` from `.env.example`:**
   ```bash
   cp .env.example .env
   ```

3. **Configure environment variables in `.env`:**

   | Variable | Description |
   | :--- | :--- |
   | `EXPO_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
   | `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key |
   | `EXPO_PUBLIC_RAZORPAY_KEY_ID` | Razorpay Test Key ID (`rzp_test_...`) |

   > Without `.env`, the app runs in **Demo Mode** with realistic sample restaurants, menus, cart, checkout (COD), orders, and an interactive Customer/Admin role switcher so you can preview the full UI immediately.

4. **Create Supabase tables & seed data:**
   - Run [supabase/schema.sql](supabase/schema.sql) in your Supabase **SQL Editor**.
   - This creates all 6 tables (`profiles` with `role` `'customer' | 'admin'`, `categories`, `restaurants`, `menu_items`, `orders`, `order_items`), enables **Row Level Security**, enables **Realtime** on `orders`, and seeds 6 categories, 8 restaurants, and 40 menu items.
   - To make any signed-up user an admin, go to **Table Editor → `profiles`** and change their `role` from `customer` to `admin`.

5. **Run the app:**
   ```bash
   npx expo start -c
   ```
   Scan the QR code with **Expo Go** on iOS/Android, or press `i` / `a` / `w`.

## Screenshots

| Home | Search | Cart & Checkout |
| :---: | :---: | :---: |
| *Add screenshot* | *Add screenshot* | *Add screenshot* |

| Live Order Tracking | Profile | Admin Panel |
| :---: | :---: | :---: |
| *Add screenshot* | *Add screenshot* | *Add screenshot* |
