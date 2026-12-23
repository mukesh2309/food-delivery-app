import type { Category, MenuItem, Restaurant } from '@/types';

export const DEMO_CATEGORIES: Category[] = [
  {
    id: 'cat-biryani',
    name: 'Biryani',
    image_url:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
  },
  {
    id: 'cat-pizza',
    name: 'Pizza',
    image_url:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
  },
  {
    id: 'cat-burgers',
    name: 'Burgers',
    image_url:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
  },
  {
    id: 'cat-north',
    name: 'North Indian',
    image_url:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400',
  },
  {
    id: 'cat-south',
    name: 'South Indian',
    image_url:
      'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400',
  },
  {
    id: 'cat-desserts',
    name: 'Desserts',
    image_url:
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400',
  },
];

export const DEMO_RESTAURANTS: Restaurant[] = [
  {
    id: 'rest-1',
    name: 'Royal Dum Biryani',
    image_url:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800',
    rating: 4.6,
    delivery_time: '25-30 mins',
    delivery_fee: 29,
    category_id: 'cat-biryani',
  },
  {
    id: 'rest-2',
    name: 'Hyderabadi Spice House',
    image_url:
      'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=800',
    rating: 4.4,
    delivery_time: '30-35 mins',
    delivery_fee: 0,
    category_id: 'cat-biryani',
  },
  {
    id: 'rest-3',
    name: 'Crust & Oven Pizza',
    image_url:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800',
    rating: 4.5,
    delivery_time: '20-25 mins',
    delivery_fee: 35,
    category_id: 'cat-pizza',
  },
  {
    id: 'rest-4',
    name: 'Smash Burger Club',
    image_url:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
    rating: 4.5,
    delivery_time: '20-25 mins',
    delivery_fee: 20,
    category_id: 'cat-burgers',
  },
  {
    id: 'rest-5',
    name: 'Tandoor Junction',
    image_url:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800',
    rating: 4.7,
    delivery_time: '30-35 mins',
    delivery_fee: 0,
    category_id: 'cat-north',
  },
  {
    id: 'rest-6',
    name: 'Dosa Express',
    image_url:
      'https://images.unsplash.com/photo-1630383249896-424e482df921?w=800',
    rating: 4.6,
    delivery_time: '15-20 mins',
    delivery_fee: 15,
    category_id: 'cat-south',
  },
  {
    id: 'rest-7',
    name: 'Sugar & Crumb Bakery',
    image_url:
      'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800',
    rating: 4.8,
    delivery_time: '20-25 mins',
    delivery_fee: 25,
    category_id: 'cat-desserts',
  },
];

export const DEMO_MENU_ITEMS: MenuItem[] = [
  // Royal Dum Biryani
  {
    id: 'item-101',
    restaurant_id: 'rest-1',
    name: 'Chicken Dum Biryani',
    description: 'Slow-cooked basmati rice with spiced chicken and raita',
    price: 279,
    image_url:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
    is_veg: false,
  },
  {
    id: 'item-102',
    restaurant_id: 'rest-1',
    name: 'Paneer Subz Biryani',
    description: 'Fragrant saffron rice with marinated paneer cubes',
    price: 249,
    image_url:
      'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400',
    is_veg: true,
  },
  {
    id: 'item-103',
    restaurant_id: 'rest-1',
    name: 'Mutton Hyderabadi Biryani',
    description: 'Tender mutton layered with caramelized onions',
    price: 349,
    image_url:
      'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=400',
    is_veg: false,
  },
  {
    id: 'item-104',
    restaurant_id: 'rest-1',
    name: 'Chicken 65 Starter',
    description: 'Crispy curry-leaf tossed spicy chicken bites',
    price: 219,
    image_url:
      'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=400',
    is_veg: false,
  },
  // Hyderabadi Spice House
  {
    id: 'item-201',
    restaurant_id: 'rest-2',
    name: 'Chicken Tikka Biryani',
    description: 'Char-grilled tikka pieces folded into dum rice',
    price: 299,
    image_url:
      'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=400',
    is_veg: false,
  },
  {
    id: 'item-202',
    restaurant_id: 'rest-2',
    name: 'Veg Nizami Biryani',
    description: 'Garden vegetables in saffron basmati rice',
    price: 199,
    image_url:
      'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400',
    is_veg: true,
  },
  {
    id: 'item-203',
    restaurant_id: 'rest-2',
    name: 'Egg Roast Biryani',
    description: 'Spiced boiled eggs with aromatic dum rice',
    price: 219,
    image_url:
      'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
    is_veg: false,
  },
  // Crust & Oven Pizza
  {
    id: 'item-301',
    restaurant_id: 'rest-3',
    name: 'Classic Margherita',
    description: 'Fresh mozzarella, basil, San Marzano tomato sauce',
    price: 249,
    image_url:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400',
    is_veg: true,
  },
  {
    id: 'item-302',
    restaurant_id: 'rest-3',
    name: 'Peri Peri Paneer Pizza',
    description: 'Spicy paneer, red paprika, onions, mozzarella',
    price: 319,
    image_url:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400',
    is_veg: true,
  },
  {
    id: 'item-303',
    restaurant_id: 'rest-3',
    name: 'BBQ Chicken Pizza',
    description: 'Smoky chicken, bell peppers, mozzarella',
    price: 349,
    image_url:
      'https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=400',
    is_veg: false,
  },
  {
    id: 'item-304',
    restaurant_id: 'rest-3',
    name: 'Cheesy Garlic Bread',
    description: 'Toasted sourdough sticks with herb butter',
    price: 149,
    image_url:
      'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=400',
    is_veg: true,
  },
  // Smash Burger Club
  {
    id: 'item-401',
    restaurant_id: 'rest-4',
    name: 'Crispy Aloo Tikki Burger',
    description: 'Herb potato patty, chipotle mayo, lettuce',
    price: 139,
    image_url:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
    is_veg: true,
  },
  {
    id: 'item-402',
    restaurant_id: 'rest-4',
    name: 'Double Chicken Smash',
    description: 'Double seared chicken patties, cheddar, pickles',
    price: 259,
    image_url:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400',
    is_veg: false,
  },
  {
    id: 'item-403',
    restaurant_id: 'rest-4',
    name: 'Peri Peri Fries',
    description: 'Crispy skin-on fries dusted with peri peri',
    price: 119,
    image_url:
      'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400',
    is_veg: true,
  },
  // Tandoor Junction
  {
    id: 'item-501',
    restaurant_id: 'rest-5',
    name: 'Paneer Butter Masala',
    description: 'Cottage cheese simmered in buttery tomato gravy',
    price: 269,
    image_url:
      'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400',
    is_veg: true,
  },
  {
    id: 'item-502',
    restaurant_id: 'rest-5',
    name: 'Butter Chicken',
    description: 'Tandoori chicken in rich creamy tomato sauce',
    price: 319,
    image_url:
      'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400',
    is_veg: false,
  },
  {
    id: 'item-503',
    restaurant_id: 'rest-5',
    name: 'Garlic Butter Naan',
    description: 'Charred tandoori naan brushed with garlic butter',
    price: 65,
    image_url:
      'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400',
    is_veg: true,
  },
  // Dosa Express
  {
    id: 'item-601',
    restaurant_id: 'rest-6',
    name: 'Mysore Masala Dosa',
    description: 'Crispy crepe with spicy red chutney and potato masala',
    price: 149,
    image_url:
      'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400',
    is_veg: true,
  },
  {
    id: 'item-602',
    restaurant_id: 'rest-6',
    name: 'Steamed Idli & Vada',
    description: '2 soft idlis and 1 crispy medu vada with sambar',
    price: 119,
    image_url:
      'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400',
    is_veg: true,
  },
  {
    id: 'item-603',
    restaurant_id: 'rest-6',
    name: 'Filter Coffee',
    description: 'Authentic South Indian frothy filter coffee',
    price: 69,
    image_url:
      'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400',
    is_veg: true,
  },
  // Sugar & Crumb Bakery
  {
    id: 'item-701',
    restaurant_id: 'rest-7',
    name: 'Belgian Truffle Pastry',
    description: 'Layered dark chocolate sponge and ganache',
    price: 159,
    image_url:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400',
    is_veg: true,
  },
  {
    id: 'item-702',
    restaurant_id: 'rest-7',
    name: 'Blueberry Cheesecake',
    description: 'Creamy baked cheesecake with blueberry compote',
    price: 229,
    image_url:
      'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400',
    is_veg: true,
  },
  {
    id: 'item-703',
    restaurant_id: 'rest-7',
    name: 'Fudge Walnut Brownie',
    description: 'Chewy dark chocolate brownie with roasted walnuts',
    price: 129,
    image_url:
      'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400',
    is_veg: true,
  },
];
