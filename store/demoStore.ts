import { create } from 'zustand';

import {
  DEMO_CATEGORIES,
  DEMO_MENU_ITEMS,
  DEMO_RESTAURANTS,
} from '@/lib/mockData';
import type {
  Category,
  MenuItem,
  OrderStatus,
  Profile,
  Restaurant,
  UserRole,
} from '@/types';

export interface DemoOrderRecord {
  id: string;
  user_id: string;
  customer_name: string;
  total: number;
  status: OrderStatus;
  address: string;
  payment_id: string | null;
  created_at: string;
  items: Array<{
    id: string;
    order_id: string;
    menu_item_id: string;
    quantity: number;
    price: number;
    menu_item: Pick<MenuItem, 'id' | 'name' | 'image_url' | 'is_veg'> | null;
  }>;
}

interface DemoState {
  isSignedIn: boolean;
  profile: Profile;
  categories: Category[];
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  orders: DemoOrderRecord[];
  setSignedIn: (signedIn: boolean) => void;
  setRole: (role: UserRole) => void;
  updateAddress: (address: string) => void;
  addMenuItem: (item: Omit<MenuItem, 'id'>) => MenuItem;
  createOrder: (input: {
    total: number;
    address: string;
    paymentId: string | null;
    items: Array<{ menuItemId: string; quantity: number; price: number }>;
  }) => DemoOrderRecord;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
}

const INITIAL_ORDERS: DemoOrderRecord[] = [
  {
    id: 'demo-order-1',
    user_id: 'demo-user',
    customer_name: 'Aarav Sharma',
    total: 322,
    status: 'on_the_way',
    address: '42 MG Road, Indiranagar, Bengaluru',
    payment_id: 'pay_demo_1001',
    created_at: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    items: [
      {
        id: 'doi-1',
        order_id: 'demo-order-1',
        menu_item_id: 'item-101',
        quantity: 1,
        price: 279,
        menu_item: {
          id: 'item-101',
          name: 'Chicken Dum Biryani',
          image_url:
            'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
          is_veg: false,
        },
      },
    ],
  },
  {
    id: 'demo-order-2',
    user_id: 'demo-user',
    customer_name: 'Aarav Sharma',
    total: 296,
    status: 'delivered',
    address: '42 MG Road, Indiranagar, Bengaluru',
    payment_id: null,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    items: [
      {
        id: 'doi-2',
        order_id: 'demo-order-2',
        menu_item_id: 'item-301',
        quantity: 1,
        price: 249,
        menu_item: {
          id: 'item-301',
          name: 'Classic Margherita',
          image_url:
            'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
          is_veg: true,
        },
      },
    ],
  },
];

export const useDemoStore = create<DemoState>((set, get) => ({
  isSignedIn: true,
  profile: {
    id: 'demo-user',
    name: 'Aarav Sharma',
    phone: '9876543210',
    address: '42 MG Road, Indiranagar, Bengaluru',
    role: 'customer',
  },
  categories: DEMO_CATEGORIES,
  restaurants: DEMO_RESTAURANTS,
  menuItems: DEMO_MENU_ITEMS,
  orders: INITIAL_ORDERS,

  setSignedIn: (signedIn) => set({ isSignedIn: signedIn }),

  setRole: (role) =>
    set((state) => ({
      profile: { ...state.profile, role },
    })),

  updateAddress: (address) =>
    set((state) => ({
      profile: { ...state.profile, address },
    })),

  addMenuItem: (input) => {
    const newItem: MenuItem = {
      ...input,
      id: `demo-item-${Date.now()}`,
    };
    set((state) => ({
      menuItems: [newItem, ...state.menuItems],
    }));
    return newItem;
  },

  createOrder: (input) => {
    const orderId = `demo-order-${Date.now()}`;
    const state = get();
    const orderItems = input.items.map((entry, idx) => {
      const found = state.menuItems.find((m) => m.id === entry.menuItemId);
      return {
        id: `doi-${Date.now()}-${idx}`,
        order_id: orderId,
        menu_item_id: entry.menuItemId,
        quantity: entry.quantity,
        price: entry.price,
        menu_item: found
          ? {
              id: found.id,
              name: found.name,
              image_url: found.image_url,
              is_veg: found.is_veg,
            }
          : null,
      };
    });

    const newOrder: DemoOrderRecord = {
      id: orderId,
      user_id: state.profile.id,
      customer_name: state.profile.name,
      total: Math.round(input.total),
      status: 'placed',
      address: input.address,
      payment_id: input.paymentId,
      created_at: new Date().toISOString(),
      items: orderItems,
    };

    set((prev) => ({
      orders: [newOrder, ...prev.orders],
      profile: { ...prev.profile, address: input.address },
    }));

    return newOrder;
  },

  updateOrderStatus: (orderId, status) =>
    set((state) => ({
      orders: state.orders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      ),
    })),
}));
