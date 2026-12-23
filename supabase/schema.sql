-- Run this in Supabase Dashboard -> SQL Editor.
-- To make any user an admin after they sign up, open Table Editor -> profiles and set role = 'admin',
-- or run: update public.profiles set role = 'admin' where id = '<USER_UUID>';

create extension if not exists "pgcrypto";

-- 1. Tables
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  phone text,
  address text,
  role text not null default 'customer' check (role in ('customer', 'admin'))
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_url text
);

create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_url text,
  rating numeric not null default 4.2,
  delivery_time text not null,
  delivery_fee int not null default 0,
  category_id uuid not null references public.categories (id) on delete cascade
);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  name text not null,
  description text,
  price int not null,
  image_url text,
  is_veg boolean not null default true
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  total int not null,
  status text not null default 'placed' check (status in ('placed', 'preparing', 'on_the_way', 'delivered', 'cancelled')),
  address text not null,
  payment_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  menu_item_id uuid not null references public.menu_items (id) on delete restrict,
  quantity int not null check (quantity > 0),
  price int not null
);

-- 2. Security helpers (avoid RLS recursion and block role self-escalation)
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.get_my_role()
returns text
language sql
security definer
stable
set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid();
$$;

-- Automatically create a profiles row whenever a user signs up (works even before email verification)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, phone, address, role)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(new.email, '@', 1)),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    null,
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for any users who signed up before this trigger was added
insert into public.profiles (id, name, phone, address, role)
select
  u.id,
  coalesce(nullif(u.raw_user_meta_data ->> 'name', ''), split_part(u.email, '@', 1)),
  nullif(u.raw_user_meta_data ->> 'phone', ''),
  null,
  'customer'
from auth.users u
on conflict (id) do nothing;

-- 3. Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.restaurants enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Public catalog read
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories for select
  using (true);

drop policy if exists "Public can read restaurants" on public.restaurants;
create policy "Public can read restaurants"
  on public.restaurants for select
  using (true);

drop policy if exists "Public can read menu_items" on public.menu_items;
create policy "Public can read menu_items"
  on public.menu_items for select
  using (true);

-- Customer profile policies (users cannot promote themselves to admin)
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'customer');

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = public.get_my_role());

-- Customer orders policies
drop policy if exists "Users can read own orders" on public.orders;
create policy "Users can read own orders"
  on public.orders for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create own orders" on public.orders;
create policy "Users can create own orders"
  on public.orders for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can read own order_items" on public.order_items;
create policy "Users can read own order_items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

drop policy if exists "Users can insert own order_items" on public.order_items;
create policy "Users can insert own order_items"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

-- Admin policies (driven by profiles.role = 'admin')
drop policy if exists "Admin can read all profiles" on public.profiles;
create policy "Admin can read all profiles"
  on public.profiles for select
  using (public.is_admin());

drop policy if exists "Admin can read all orders" on public.orders;
create policy "Admin can read all orders"
  on public.orders for select
  using (public.is_admin());

drop policy if exists "Admin can update orders" on public.orders;
create policy "Admin can update orders"
  on public.orders for update
  using (public.is_admin());

drop policy if exists "Admin can insert menu_items" on public.menu_items;
create policy "Admin can insert menu_items"
  on public.menu_items for insert
  with check (public.is_admin());

drop policy if exists "Admin can insert restaurants" on public.restaurants;
create policy "Admin can insert restaurants"
  on public.restaurants for insert
  with check (public.is_admin());

-- 4. Enable Realtime on orders (idempotent)
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;

-- 5. Seed Data: 6 categories, 8 restaurants, 5 menu items each
insert into public.categories (id, name, image_url) values
  ('11111111-1111-1111-1111-111111111101', 'Biryani', 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400'),
  ('11111111-1111-1111-1111-111111111102', 'Pizza', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400'),
  ('11111111-1111-1111-1111-111111111103', 'Burgers', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400'),
  ('11111111-1111-1111-1111-111111111104', 'North Indian', 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400'),
  ('11111111-1111-1111-1111-111111111105', 'South Indian', 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400'),
  ('11111111-1111-1111-1111-111111111106', 'Desserts', 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400')
on conflict (id) do nothing;

insert into public.restaurants (id, name, image_url, rating, delivery_time, delivery_fee, category_id) values
  ('22222222-2222-2222-2222-222222222201', 'Royal Dum Biryani', 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800', 4.6, '25-30 mins', 29, '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222202', 'Hyderabadi Spice House', 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=800', 4.4, '30-35 mins', 0, '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222203', 'Crust & Oven Pizza', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800', 4.5, '20-25 mins', 35, '11111111-1111-1111-1111-111111111102'),
  ('22222222-2222-2222-2222-222222222204', 'Napoli Woodfire', 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=800', 4.3, '25-30 mins', 25, '11111111-1111-1111-1111-111111111102'),
  ('22222222-2222-2222-2222-222222222205', 'Smash Burger Club', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800', 4.5, '20-25 mins', 20, '11111111-1111-1111-1111-111111111103'),
  ('22222222-2222-2222-2222-222222222206', 'Tandoor Junction', 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800', 4.7, '30-35 mins', 0, '11111111-1111-1111-1111-111111111104'),
  ('22222222-2222-2222-2222-222222222207', 'Dosa Express', 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=800', 4.6, '15-20 mins', 15, '11111111-1111-1111-1111-111111111105'),
  ('22222222-2222-2222-2222-222222222208', 'Sugar & Crumb Bakery', 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800', 4.8, '20-25 mins', 25, '11111111-1111-1111-1111-111111111106')
on conflict (id) do nothing;

insert into public.menu_items (id, restaurant_id, name, description, price, image_url, is_veg) values
  -- Royal Dum Biryani
  ('33333333-3333-3333-3333-333333330101', '22222222-2222-2222-2222-222222222201', 'Chicken Dum Biryani', 'Slow-cooked basmati rice with spiced chicken and raita', 279, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400', false),
  ('33333333-3333-3333-3333-333333330102', '22222222-2222-2222-2222-222222222201', 'Paneer Subz Biryani', 'Fragrant saffron rice with marinated paneer cubes', 249, 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400', true),
  ('33333333-3333-3333-3333-333333330103', '22222222-2222-2222-2222-222222222201', 'Mutton Hyderabadi Biryani', 'Tender mutton layered with caramelized onions', 349, 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=400', false),
  ('33333333-3333-3333-3333-333333330104', '22222222-2222-2222-2222-222222222201', 'Chicken 65 Starter', 'Crispy curry-leaf tossed spicy chicken bites', 219, 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=400', false),
  ('33333333-3333-3333-3333-333333330105', '22222222-2222-2222-2222-222222222201', 'Double Ka Meetha', 'Traditional saffron bread pudding with nuts', 119, 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400', true),
  -- Hyderabadi Spice House
  ('33333333-3333-3333-3333-333333330201', '22222222-2222-2222-2222-222222222202', 'Egg Roast Biryani', 'Spiced boiled eggs with aromatic dum rice', 219, 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400', false),
  ('33333333-3333-3333-3333-333333330202', '22222222-2222-2222-2222-222222222202', 'Veg Nizami Biryani', 'Garden vegetables in saffron basmati rice', 199, 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400', true),
  ('33333333-3333-3333-3333-333333330203', '22222222-2222-2222-2222-222222222202', 'Chicken Tikka Biryani', 'Char-grilled tikka pieces folded into dum rice', 299, 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=400', false),
  ('33333333-3333-3333-3333-333333330204', '22222222-2222-2222-2222-222222222202', 'Mirchi Ka Salan', 'Rich peanut and sesame curry side', 99, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400', true),
  ('33333333-3333-3333-3333-333333330205', '22222222-2222-2222-2222-222222222202', 'Mint Chaas', 'Chilled spiced buttermilk', 59, 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400', true),
  -- Crust & Oven Pizza
  ('33333333-3333-3333-3333-333333330301', '22222222-2222-2222-2222-222222222203', 'Classic Margherita', 'Fresh mozzarella, basil, San Marzano tomato sauce', 249, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400', true),
  ('33333333-3333-3333-3333-333333330302', '22222222-2222-2222-2222-222222222203', 'Peri Peri Paneer Pizza', 'Spicy paneer, red paprika, onions, mozzarella', 319, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', true),
  ('33333333-3333-3333-3333-333333330303', '22222222-2222-2222-2222-222222222203', 'BBQ Chicken Pizza', 'Smoky chicken, bell peppers, mozzarella', 349, 'https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=400', false),
  ('33333333-3333-3333-3333-333333330304', '22222222-2222-2222-2222-222222222203', 'Cheesy Garlic Bread', 'Toasted sourdough sticks with herb butter', 149, 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=400', true),
  ('33333333-3333-3333-3333-333333330305', '22222222-2222-2222-2222-222222222203', 'Choco Lava Cake', 'Warm molten dark chocolate cake', 129, 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=400', true),
  -- Napoli Woodfire
  ('33333333-3333-3333-3333-333333330401', '22222222-2222-2222-2222-222222222204', 'Farmhouse Woodfire', 'Mushrooms, olives, sweet corn, bell peppers', 289, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400', true),
  ('33333333-3333-3333-3333-333333330402', '22222222-2222-2222-2222-222222222204', 'Chicken Pepperoni Pizza', 'Crispy chicken pepperoni with extra cheese', 359, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400', false),
  ('33333333-3333-3333-3333-333333330403', '22222222-2222-2222-2222-222222222204', 'Four Cheese Pizza', 'Mozzarella, cheddar, parmesan, feta blend', 329, 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400', true),
  ('33333333-3333-3333-3333-333333330404', '22222222-2222-2222-2222-222222222204', 'Penne Arrabbiata', 'Spicy garlic tomato pasta with olives', 239, 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400', true),
  ('33333333-3333-3333-3333-333333330405', '22222222-2222-2222-2222-222222222204', 'Peach Iced Tea', 'Chilled brewed iced tea with peach', 89, 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400', true),
  -- Smash Burger Club
  ('33333333-3333-3333-3333-333333330501', '22222222-2222-2222-2222-222222222205', 'Crispy Aloo Tikki Burger', 'Herb potato patty, chipotle mayo, lettuce', 139, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', true),
  ('33333333-3333-3333-3333-333333330502', '22222222-2222-2222-2222-222222222205', 'Double Chicken Smash', 'Double seared chicken patties, cheddar, pickles', 259, 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400', false),
  ('33333333-3333-3333-3333-333333330503', '22222222-2222-2222-2222-222222222205', 'Paneer Makhani Burger', 'Grilled paneer patty in creamy makhani glaze', 189, 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400', true),
  ('33333333-3333-3333-3333-333333330504', '22222222-2222-2222-2222-222222222205', 'Peri Peri Fries', 'Crispy skin-on fries dusted with peri peri', 119, 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400', true),
  ('33333333-3333-3333-3333-333333330505', '22222222-2222-2222-2222-222222222205', 'Belgian Chocolate Shake', 'Thick dark chocolate milkshake', 149, 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400', true),
  -- Tandoor Junction
  ('33333333-3333-3333-3333-333333330601', '22222222-2222-2222-2222-222222222206', 'Paneer Butter Masala', 'Cottage cheese simmered in buttery tomato gravy', 269, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400', true),
  ('33333333-3333-3333-3333-333333330602', '22222222-2222-2222-2222-222222222206', 'Butter Chicken', 'Tandoori chicken in rich creamy tomato sauce', 319, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400', false),
  ('33333333-3333-3333-3333-333333330603', '22222222-2222-2222-2222-222222222206', 'Dal Makhani', 'Slow-simmered black lentils finished with cream', 229, 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400', true),
  ('33333333-3333-3333-3333-333333330604', '22222222-2222-2222-2222-222222222206', 'Garlic Butter Naan', 'Charred tandoori naan brushed with garlic butter', 65, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400', true),
  ('33333333-3333-3333-3333-333333330605', '22222222-2222-2222-2222-222222222206', 'Gulab Jamun (2 pcs)', 'Warm khoya dumplings in cardamom syrup', 89, 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400', true),
  -- Dosa Express
  ('33333333-3333-3333-3333-333333330701', '22222222-2222-2222-2222-222222222207', 'Mysore Masala Dosa', 'Crispy crepe with spicy red chutney and potato masala', 149, 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400', true),
  ('33333333-3333-3333-3333-333333330702', '22222222-2222-2222-2222-222222222207', 'Ghee Roast Dosa', 'Golden thin dosa roasted in pure cow ghee', 159, 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400', true),
  ('33333333-3333-3333-3333-333333330703', '22222222-2222-2222-2222-222222222207', 'Steamed Idli & Vada', '2 soft idlis and 1 crispy medu vada with sambar', 119, 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400', true),
  ('33333333-3333-3333-3333-333333330704', '22222222-2222-2222-2222-222222222207', 'Onion Uttapam', 'Thick rice pancake topped with onions and coriander', 139, 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400', true),
  ('33333333-3333-3333-3333-333333330705', '22222222-2222-2222-2222-222222222207', 'Filter Coffee', 'Authentic South Indian frothy filter coffee', 69, 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400', true),
  -- Sugar & Crumb Bakery
  ('33333333-3333-3333-3333-333333330801', '22222222-2222-2222-2222-222222222208', 'Belgian Truffle Pastry', 'Layered dark chocolate sponge and ganache', 159, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400', true),
  ('33333333-3333-3333-3333-333333330802', '22222222-2222-2222-2222-222222222208', 'Blueberry Cheesecake', 'Creamy baked cheesecake with blueberry compote', 229, 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400', true),
  ('33333333-3333-3333-3333-333333330803', '22222222-2222-2222-2222-222222222208', 'Fudge Walnut Brownie', 'Chewy dark chocolate brownie with roasted walnuts', 129, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400', true),
  ('33333333-3333-3333-3333-333333330804', '22222222-2222-2222-2222-222222222208', 'Glazed Donuts (Box of 2)', 'Classic vanilla and chocolate dipped donuts', 169, 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400', true),
  ('33333333-3333-3333-3333-333333330805', '22222222-2222-2222-2222-222222222208', 'Tiramisu Cup', 'Espresso-soaked sponge with mascarpone cream', 249, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400', true)
on conflict (id) do nothing;
