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
   | `EXPO_PUBLIC_ADMIN_EMAIL` | Email allowed to see and use the Admin Panel |

4. **Create Supabase tables & policies:**
   - Tables: `profiles`, `categories`, `restaurants`, `menu_items`, `orders`, `order_items`
   - Allowed `orders.status` values: `placed`, `preparing`, `on_the_way`, `delivered`, `cancelled`
   - Enable **Row Level Security** (public read on `categories`/`restaurants`/`menu_items`; user read/write on their own `profiles`/`orders`/`order_items`; admin read/update on `orders`).
   - Enable **Supabase Realtime** on the `orders` table (`alter publication supabase_realtime add table orders;`).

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
