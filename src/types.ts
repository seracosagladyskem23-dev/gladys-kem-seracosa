export type AccountRole = 'customer' | 'staff' | 'vendor' | 'admin';

export type OrderStatus =
  | 'Confirmed'
  | 'Preparing'
  | 'Ready'
  | 'Completed'
  | 'Cancelled';

export type FulfillmentType = 'pickup' | 'delivery';

export type PaymentMethodType =
  | 'Saved Card'
  | 'New Card'
  | 'Kafoodie Wallet'
  | 'Cash on Delivery'
  | 'Counter Pay';

export type PaymentStatus = 'Paid' | 'Pending Collection' | 'Refunded';

export type AppView =
  | 'stalls'
  | 'stall-detail'
  | 'menus'
  | 'orders'
  | 'payments'
  | 'profile'
  | 'auth'
  | 'my-stall'
  | 'staff'
  | 'admin';

export interface SavedPaymentMethod {
  id: string;
  label: string;
  brand: 'Visa' | 'Mastercard' | 'Amex' | 'Digital Wallet';
  last4: string;
  expiry: string;
  isDefault: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  password: string;
  role: AccountRole;
  assignedStallId?: string;
  phone: string;
  address: string;
  bio: string;
  dietaryPreferences: string[];
  walletBalance: number;
  savedPaymentMethods: SavedPaymentMethod[];
  avatarColor: string;
  joinedAt: string;
}

export interface MenuOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface MenuItem {
  id: string;
  stallId: string;
  name: string;
  description: string;
  price: number;
  category: 'Signature Mains' | 'Small Plates' | 'Drinks & Sweets';
  dietaryTags: string[];
  prepMinutes: number;
  available: boolean;
  featured?: boolean;
  options?: MenuOption[];
}

export interface Stall {
  id: string;
  ownerId: string;
  name: string;
  cuisine: string;
  bayLocation: string;
  tagline: string;
  story: string;
  imageUrl: string;
  prepTimeRange: string;
  rating: number;
  reviewCount: number;
  hours: string;
  isOpen: boolean;
  menu: MenuItem[];
}

export interface CartItem {
  cartItemId: string;
  stallId: string;
  stallName: string;
  menuItem: MenuItem;
  quantity: number;
  selectedOptions: MenuOption[];
  specialInstructions: string;
}

export interface OrderLineItem {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  selectedOptionLabels: string[];
  specialInstructions: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  stallId: string;
  stallName: string;
  fulfillmentType: FulfillmentType;
  deliveryAddress?: string;
  paymentMethod: string;
  paymentMethodDetail?: string;
  paymentStatus: PaymentStatus;
  paymentTransactionId?: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
}

export interface PaymentTransaction {
  id: string;
  reference: string;
  orderId: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  stallId: string;
  stallName: string;
  method: string;
  methodDetail: string;
  amount: number;
  platformFee: number;
  netToStall: number;
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}
