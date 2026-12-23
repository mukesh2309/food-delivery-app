import { create } from 'zustand';

import type { MenuItem } from '@/types';

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  specialInstructions?: string;
}

interface CartState {
  restaurantId: string | null;
  items: CartItem[];
  addItem: (item: MenuItem, quantity?: number, specialInstructions?: string) => void;
  removeItem: (menuItemId: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  restaurantId: null,
  items: [],

  addItem: (menuItem, quantity = 1, specialInstructions) => {
    set((state) => {
      // Reset cart if switching to a different restaurant
      const baseItems =
        state.restaurantId && state.restaurantId !== menuItem.restaurant_id
          ? []
          : state.items;

      const existing = baseItems.find((i) => i.menuItem.id === menuItem.id);
      const updatedItems = existing
        ? baseItems.map((i) =>
            i.menuItem.id === menuItem.id
              ? {
                  ...i,
                  quantity: i.quantity + quantity,
                  specialInstructions: specialInstructions ?? i.specialInstructions,
                }
              : i
          )
        : [...baseItems, { menuItem, quantity, specialInstructions }];

      return {
        restaurantId: menuItem.restaurant_id,
        items: updatedItems,
      };
    });
  },

  removeItem: (menuItemId) => {
    set((state) => {
      const items = state.items.filter((i) => i.menuItem.id !== menuItemId);
      return {
        items,
        restaurantId: items.length > 0 ? state.restaurantId : null,
      };
    });
  },

  updateQuantity: (menuItemId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(menuItemId);
      return;
    }
    set((state) => ({
      items: state.items.map((i) =>
        i.menuItem.id === menuItemId ? { ...i, quantity } : i
      ),
    }));
  },

  clearCart: () => set({ restaurantId: null, items: [] }),

  getTotalPrice: () =>
    get().items.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0),

  getTotalItems: () =>
    get().items.reduce((sum, item) => sum + item.quantity, 0),
}));
