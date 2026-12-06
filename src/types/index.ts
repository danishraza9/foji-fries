export type PageId =
  | 'home'
  | 'menu'
  | 'gallery'
  | 'about'
  | 'pickup'
  | 'contact'
  | 'checkout'
  | 'admin';

export type MenuCategory = 'fries' | 'loaded' | 'drinks';

export interface ProductSizeOption {
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  description: string;
  /** Sizes with PKR prices. For single-price items (e.g., Loaded Potato), leave empty and use fixedPrice. */
  sizes?: ProductSizeOption[];
  /** Fixed PKR price when the item has only a single standard serving (Loaded Potato). */
  fixedPrice?: number;
  /** Optional flavour choices (e.g., Flavoured Fries). */
  flavours?: string[];
  /** Optional drink type choices (e.g., Drinks: Black, White, Orange). */
  drinkTypes?: string[];
  /** Optional path or URL to a genuine FOJI FRIES product photograph. */
  imageUrl?: string;
  imageAlt?: string;
  badge?: string;
  active: boolean;
  sortOrder: number;
}

export interface CartItem {
  /** Unique composite key combining item id + size + flavour + drinkType */
  cartKey: string;
  productId: string;
  name: string;
  category: MenuCategory;
  size?: string;
  flavour?: string;
  drinkType?: string;
  unitPrice: number;
  quantity: number;
  imageUrl?: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Accepted'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Completed';

export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Accepted',
  'Preparing',
  'Ready for Pickup',
  'Completed',
];

export interface OrderItemRecord {
  productId: string;
  name: string;
  size?: string;
  flavour?: string;
  drinkType?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone?: string;
  pickupNotes?: string;
  items: OrderItemRecord[];
  subtotal: number;
  totalAmount: number;
  currency: 'PKR';
  fulfillmentType: 'PICKUP_ONLY';
  status: OrderStatus;
  whatsappInitiated: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderPayload {
  customerName: string;
  customerPhone?: string;
  pickupNotes?: string;
  items: Array<{
    productId: string;
    size?: string;
    flavour?: string;
    drinkType?: string;
    quantity: number;
  }>;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  caption: string;
  category: 'Brand' | 'Fries' | 'Loaded' | 'Drinks' | 'Café';
  /** Path to genuine FOJI FRIES image (e.g. /assets/foji-fries-logo.jpg or /assets/gallery/...) */
  src?: string;
  alt: string;
  /** True only when an actual genuine FOJI FRIES photograph file is present */
  isOfficialPhoto: boolean;
  expectedFilename?: string;
}

export interface FirebaseStatusResponse {
  firebaseConfigured: boolean;
  adminEmailConfigured: boolean;
  adminEmailHint: string;
  storageMode: 'sqlite' | 'unconfigured';
}
