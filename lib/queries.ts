import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { Category, Profile, Restaurant } from '@/types';

export const queryKeys = {
  categories: ['categories'] as const,
  restaurants: (categoryId?: string | null) =>
    ['restaurants', categoryId ?? 'all'] as const,
  restaurant: (id: string) => ['restaurant', id] as const,
  menuItems: (restaurantId: string) => ['menu_items', restaurantId] as const,
  orders: (userId: string) => ['orders', userId] as const,
  order: (id: string) => ['order', id] as const,
  profile: (userId: string) => ['profile', userId] as const,
};

export async function fetchCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase environment variables are not configured.');
  }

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
  if (!isSupabaseConfigured) {
    throw new Error('Supabase environment variables are not configured.');
  }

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
  if (!isSupabaseConfigured) {
    throw new Error('Supabase environment variables are not configured.');
  }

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

export async function fetchProfile(userId: string): Promise<Profile | null> {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase environment variables are not configured.');
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, phone, address')
    .eq('id', userId)
    .maybeSingle<Profile>();

  if (error) {
    throw error;
  }

  return data ?? null;
}
