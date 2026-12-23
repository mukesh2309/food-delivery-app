export type UserRole = 'customer' | 'admin';

export type OrderStatus =
  | 'placed'
  | 'preparing'
  | 'on_the_way'
  | 'delivered'
  | 'cancelled';

export interface Profile {
  id: string;
  name: string;
  phone: string | null;
  address: string | null;
  role: UserRole;
}

export interface Category {
  id: string;
  name: string;
  image_url: string | null;
}

export interface Restaurant {
  id: string;
  name: string;
  image_url: string | null;
  rating: number;
  delivery_time: string;
  delivery_fee: number;
  category_id: string;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  is_veg: boolean;
}

export interface Order {
  id: string;
  user_id: string;
  total: number;
  status: OrderStatus;
  address: string;
  payment_id: string | null;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string;
  quantity: number;
  price: number;
}
