import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type {
  Category,
  MenuItem,
  Order,
  OrderItem,
  OrderStatus,
  Profile,
  Restaurant,
} from '@/types';

export const queryKeys = {
  categories: ['categories'] as const,
  restaurants: (categoryId?: string | null) =>
    ['restaurants', categoryId ?? 'all'] as const,
  restaurant: (id: string) => ['restaurant', id] as const,
  menuItems: (restaurantId: string) => ['menu_items', restaurantId] as const,
  featuredDishes: ['featured_dishes'] as const,
  orders: (userId: string) => ['orders', userId] as const,
  order: (id: string) => ['order', id] as const,
  adminOrders: ['admin_orders'] as const,
  profile: (userId: string) => ['profile', userId] as const,
  search: (query: string) => ['search', query] as const,
};

export interface FeaturedDish extends MenuItem {
  restaurant_name: string;
}

export interface OrderSummary extends Order {
  item_count: number;
}

export interface AdminOrderSummary extends OrderSummary {
  customer_name: string;
}

export interface OrderItemWithMenu extends OrderItem {
  menu_item: Pick<MenuItem, 'id' | 'name' | 'image_url' | 'is_veg'> | null;
}

export interface OrderDetails extends Order {
  items: OrderItemWithMenu[];
}

export interface SearchResults {
  restaurants: Restaurant[];
  dishes: MenuItem[];
}

function assertSupabaseConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase environment variables are not configured.');
  }
}

export async function fetchCategories(): Promise<Category[]> {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from('categories')
    .select('id, name, image_url')
    .order('name', { ascending: true })
    .returns<Category[]>();

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function fetchRestaurants(
  categoryId?: string | null
): Promise<Restaurant[]> {
  assertSupabaseConfigured();

  let query = supabase
    .from('restaurants')
    .select('id, name, image_url, rating, delivery_time, delivery_fee, category_id')
    .order('rating', { ascending: false });

  if (categoryId) {
    query = query.eq('category_id', categoryId);
  }

  const { data, error } = await query.returns<Restaurant[]>();

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function fetchRestaurantById(
  id: string
): Promise<Restaurant | null> {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from('restaurants')
    .select('id, name, image_url, rating, delivery_time, delivery_fee, category_id')
    .eq('id', id)
    .maybeSingle<Restaurant>();

  if (error) {
    throw error;
  }

  return data ?? null;
}

export async function fetchMenuItemsByRestaurant(
  restaurantId: string
): Promise<MenuItem[]> {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from('menu_items')
    .select('id, restaurant_id, name, description, price, image_url, is_veg')
    .eq('restaurant_id', restaurantId)
    .order('name', { ascending: true })
    .returns<MenuItem[]>();

  if (error) {
    throw error;
  }

  return data ?? [];
}

interface RawFeaturedDishRow extends MenuItem {
  restaurants: { name: string } | Array<{ name: string }> | null;
}

export async function fetchFeaturedDishes(): Promise<FeaturedDish[]> {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from('menu_items')
    .select(
      'id, restaurant_id, name, description, price, image_url, is_veg, restaurants(name)'
    )
    .limit(8)
    .returns<RawFeaturedDishRow[]>();

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => {
    const relation = Array.isArray(row.restaurants)
      ? (row.restaurants[0] ?? null)
      : row.restaurants;
    return {
      id: row.id,
      restaurant_id: row.restaurant_id,
      name: row.name,
      description: row.description,
      price: row.price,
      image_url: row.image_url,
      is_veg: row.is_veg,
      restaurant_name: relation?.name ?? 'Featured Kitchen',
    };
  });
}

export interface CreateMenuItemInput {
  restaurantId: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isVeg: boolean;
}

export async function createMenuItem(
  input: CreateMenuItemInput
): Promise<MenuItem> {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from('menu_items')
    .insert({
      restaurant_id: input.restaurantId,
      name: input.name,
      description: input.description,
      price: Math.round(input.price),
      image_url: input.imageUrl,
      is_veg: input.isVeg,
    })
    .select('id, restaurant_id, name, description, price, image_url, is_veg')
    .single<MenuItem>();

  if (error || !data) {
    throw error ?? new Error('Failed to add menu item.');
  }

  return data;
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, phone, address, role')
    .eq('id', userId)
    .maybeSingle<Profile>();

  if (error) {
    throw error;
  }

  return data ?? null;
}

export interface CreateOrderInput {
  userId: string;
  total: number;
  address: string;
  paymentId: string | null;
  items: Array<{
    menuItemId: string;
    quantity: number;
    price: number;
  }>;
}

export async function createOrderWithItems(
  input: CreateOrderInput
): Promise<Order> {
  assertSupabaseConfigured();

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id: input.userId,
      total: Math.round(input.total),
      status: 'placed',
      address: input.address,
      payment_id: input.paymentId,
    })
    .select('id, user_id, total, status, address, payment_id, created_at')
    .single<Order>();

  if (orderError || !order) {
    throw orderError ?? new Error('Failed to create order.');
  }

  const orderItemsPayload = input.items.map((item) => ({
    order_id: order.id,
    menu_item_id: item.menuItemId,
    quantity: item.quantity,
    price: Math.round(item.price),
  }));

  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(orderItemsPayload);

  if (itemsError) {
    throw itemsError;
  }

  try {
    await supabase
      .from('profiles')
      .update({ address: input.address })
      .eq('id', input.userId);
  } catch {
    // Non-blocking profile update
  }

  return order;
}

interface RawUserOrderRow extends Order {
  order_items: Array<{ quantity: number }> | null;
}

export async function fetchUserOrders(
  userId: string
): Promise<OrderSummary[]> {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from('orders')
    .select(
      'id, user_id, total, status, address, payment_id, created_at, order_items(quantity)'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .returns<RawUserOrderRow[]>();

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) => {
    const itemCount = (row.order_items ?? []).reduce(
      (sum, item) => sum + item.quantity,
      0
    );
    return {
      id: row.id,
      user_id: row.user_id,
      total: row.total,
      status: row.status,
      address: row.address,
      payment_id: row.payment_id,
      created_at: row.created_at,
      item_count: itemCount,
    };
  });
}

interface RawOrderItemRow extends OrderItem {
  menu_items:
    | Pick<MenuItem, 'id' | 'name' | 'image_url' | 'is_veg'>
    | Array<Pick<MenuItem, 'id' | 'name' | 'image_url' | 'is_veg'>>
    | null;
}

interface RawOrderDetailsRow extends Order {
  order_items: RawOrderItemRow[] | null;
}

export async function fetchOrderById(id: string): Promise<OrderDetails | null> {
  assertSupabaseConfigured();

  const { data, error } = await supabase
    .from('orders')
    .select(
      `
      id,
      user_id,
      total,
      status,
      address,
      payment_id,
      created_at,
      order_items (
        id,
        order_id,
        menu_item_id,
        quantity,
        price,
        menu_items (
          id,
          name,
          image_url,
          is_veg
        )
      )
    `
    )
    .eq('id', id)
    .maybeSingle<RawOrderDetailsRow>();

  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  const normalizedItems: OrderItemWithMenu[] = (data.order_items ?? []).map(
    (item) => {
      const relation = Array.isArray(item.menu_items)
        ? (item.menu_items[0] ?? null)
        : item.menu_items;
      return {
        id: item.id,
        order_id: item.order_id,
        menu_item_id: item.menu_item_id,
        quantity: item.quantity,
        price: item.price,
        menu_item: relation,
      };
    }
  );

  return {
    id: data.id,
    user_id: data.user_id,
    total: data.total,
    status: data.status,
    address: data.address,
    payment_id: data.payment_id,
    created_at: data.created_at,
    items: normalizedItems,
  };
}

export async function fetchAllOrdersAdmin(): Promise<AdminOrderSummary[]> {
  assertSupabaseConfigured();

  const { data: ordersData, error: ordersError } = await supabase
    .from('orders')
    .select(
      'id, user_id, total, status, address, payment_id, created_at, order_items(quantity)'
    )
    .order('created_at', { ascending: false })
    .returns<RawUserOrderRow[]>();

  if (ordersError) {
    throw ordersError;
  }

  const orders = ordersData ?? [];
  const uniqueUserIds = Array.from(new Set(orders.map((o) => o.user_id)));

  const profileMap = new Map<string, string>();
  if (uniqueUserIds.length > 0) {
    const { data: profilesData } = await supabase
      .from('profiles')
      .select('id, name')
      .in('id', uniqueUserIds)
      .returns<Array<Pick<Profile, 'id' | 'name'>>>();

    for (const profile of profilesData ?? []) {
      profileMap.set(profile.id, profile.name);
    }
  }

  return orders.map((row) => ({
    id: row.id,
    user_id: row.user_id,
    total: row.total,
    status: row.status,
    address: row.address,
    payment_id: row.payment_id,
    created_at: row.created_at,
    item_count: (row.order_items ?? []).reduce(
      (sum, item) => sum + item.quantity,
      0
    ),
    customer_name: profileMap.get(row.user_id) ?? 'Customer',
  }));
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  assertSupabaseConfigured();

  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId);

  if (error) {
    throw error;
  }
}

export async function searchRestaurantsAndDishes(
  queryText: string
): Promise<SearchResults> {
  const trimmed = queryText.trim();
  if (!trimmed) {
    return { restaurants: [], dishes: [] };
  }

  assertSupabaseConfigured();

  const pattern = `%${trimmed}%`;

  const [restaurantsRes, dishesRes] = await Promise.all([
    supabase
      .from('restaurants')
      .select('id, name, image_url, rating, delivery_time, delivery_fee, category_id')
      .ilike('name', pattern)
      .order('rating', { ascending: false })
      .returns<Restaurant[]>(),
    supabase
      .from('menu_items')
      .select('id, restaurant_id, name, description, price, image_url, is_veg')
      .ilike('name', pattern)
      .order('name', { ascending: true })
      .returns<MenuItem[]>(),
  ]);

  if (restaurantsRes.error) {
    throw restaurantsRes.error;
  }
  if (dishesRes.error) {
    throw dishesRes.error;
  }

  return {
    restaurants: restaurantsRes.data ?? [],
    dishes: dishesRes.data ?? [],
  };
}
