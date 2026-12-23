export const queryKeys = {
  categories: ['categories'] as const,
  restaurants: ['restaurants'] as const,
  restaurant: (id: string) => ['restaurant', id] as const,
  menuItems: (restaurantId: string) => ['menu_items', restaurantId] as const,
  orders: (userId: string) => ['orders', userId] as const,
  order: (id: string) => ['order', id] as const,
  profile: (userId: string) => ['profile', userId] as const,
};
