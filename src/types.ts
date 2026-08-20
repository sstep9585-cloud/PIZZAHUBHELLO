export type ProductCategory = 
  | 'pizzas' 
  | 'combos' 
  | 'snacks' 
  | 'drinks' 
  | 'desserts' 
  | 'sauces'
  | 'custom';

export type ProductTag = 'hit' | 'new' | 'spicy' | 'veg' | 'meat' | 'cheese';

export interface ExtraIngredient {
  id: string;
  name: string;
  price: number;
  image?: string;
  category?: 'cheese' | 'meat' | 'veg' | 'sauce';
}

export type PizzaSize = 25 | 30 | 35; // cm
export type CrustType = 'traditional' | 'thin' | 'cheese_stuffed';

export interface ProductItem {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number; // base price (for pizzas, this is 25cm or smallest)
  image: string;
  tags?: ProductTag[];
  rating?: number;
  reviewsCount?: number;
  weight?: number; // base weight in grams
  calories?: number; // base calories in kcal
  proteins?: number;
  fats?: number;
  carbs?: number;
  isCustomizable?: boolean;
  defaultIngredients?: string[];
  removableIngredients?: string[];
  extraToppingsAvailable?: ExtraIngredient[];
  comboItems?: string[];
}

export interface CartItemOption {
  size?: PizzaSize;
  crust?: CrustType;
  removedIngredients?: string[];
  addedToppings?: ExtraIngredient[];
  sauceChoice?: string;
}

export interface CartItem {
  cartItemId: string; // unique UUID for this cart configuration
  product: ProductItem;
  quantity: number;
  options?: CartItemOption;
  unitPrice: number; // calculated price per unit with size, crust, extra toppings
}

export interface Address {
  id: string;
  title: string; // e.g., "Дом", "Работа", "Дача"
  street: string;
  house: string;
  apartment?: string;
  entrance?: string;
  floor?: string;
  intercom?: string;
  comment?: string;
  isDefault?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  birthDate?: string;
  bonusPoints: number;
  addresses: Address[];
  favoriteIds: string[];
}

export type OrderStatus = 
  | 'created' 
  | 'baking' 
  | 'packing' 
  | 'delivering' 
  | 'delivered' 
  | 'cancelled';

export interface OrderItemSummary {
  name: string;
  quantity: number;
  price: number;
  details?: string;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItemSummary[];
  deliveryType: 'courier' | 'pickup';
  address?: string;
  pickupLocation?: string;
  deliveryTime: string;
  paymentMethod: 'card_online' | 'card_courier' | 'cash' | 'sbp';
  subtotal: number;
  discount: number;
  deliveryFee: number;
  bonusUsed: number;
  total: number;
  bonusEarned: number;
  comment?: string;
  courierName?: string;
  courierPhone?: string;
  estimatedDeliveryTime?: string;
}

export interface PromoCode {
  code: string;
  discountPercent?: number;
  discountAmount?: number;
  minOrderAmount: number;
  description: string;
  freeGiftName?: string;
}
