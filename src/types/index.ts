import type { MenuItem } from '@/types';

/**
 * Official FOJI FRIES Menu Catalog
 * Contains ONLY the approved official products, flavours, drink types, sizes, and PKR prices.
 * - Loaded Potato has a single fixed price of Rs. 500 (no additional size invented).
 * - No unapproved items (such as nuggets) are included.
 */
export const OFFICIAL_MENU_ITEMS: MenuItem[] = [
  {
    id: 'flavoured-fries',
    name: 'Flavoured Fries',
    category: 'fries',
    description:
      'Golden, freshly fried crisp potatoes tossed to order in your choice of our four signature Pakistani-inspired seasonings.',
    flavours: ['Malai Boti', 'Tikka', 'Afghani', 'Spicy'],
    sizes: [
      { label: 'Small', price: 200 },
      { label: 'Large', price: 350 },
    ],
    badge: '4 Signature Flavours',
    imageUrl: '/assets/gallery/flavoured-fries.jpg',
    imageAlt: 'FOJI FRIES Flavoured Fries',
    active: true,
    sortOrder: 1,
  },
  {
    id: 'cheese-fries',
    name: 'Cheese Fries',
    category: 'fries',
    description:
      'Hot, crispy fries generously layered with rich, velvety melted cheese for a warm and comforting café-style bite.',
    sizes: [
      { label: 'Small', price: 400 },
      { label: 'Large', price: 500 },
    ],
    badge: 'Rich & Creamy',
    imageUrl: '/assets/gallery/cheese-fries.jpg',
    imageAlt: 'FOJI FRIES Cheese Fries',
    active: true,
    sortOrder: 2,
  },
  {
    id: 'pizza-fries',
    name: 'Pizza Fries',
    category: 'fries',
    description:
      'Crispy golden fries topped with savoury pizza-style sauce, melted cheese, and aromatic seasoning — hearty and shareable.',
    sizes: [
      { label: 'Small', price: 550 },
      { label: 'Large', price: 700 },
    ],
    badge: 'Café Favourite',
    imageUrl: '/assets/gallery/pizza-fries.jpg',
    imageAlt: 'FOJI FRIES Pizza Fries',
    active: true,
    sortOrder: 3,
  },
  {
    id: 'loaded-potato',
    name: 'Loaded Potato',
    category: 'loaded',
    description:
      'A warm, hearty loaded potato crafted to order with generous savoury toppings — served in our signature single portion.',
    fixedPrice: 500,
    badge: 'Signature Portion',
    imageUrl: '/assets/gallery/loaded-potato.jpg',
    imageAlt: 'FOJI FRIES Loaded Potato',
    active: true,
    sortOrder: 4,
  },
  {
    id: 'drinks',
    name: 'Drinks',
    category: 'drinks',
    description:
      'Chilled fizzy refreshment to pair with your fries. Choose Black, White, or Orange in Regular, 345ml, or 500ml.',
    drinkTypes: ['Black', 'White', 'Orange'],
    sizes: [
      { label: 'Regular', price: 100 },
      { label: '345ml', price: 120 },
      { label: '500ml', price: 150 },
    ],
    badge: 'Served Chilled',
    imageUrl: '/assets/gallery/drinks.jpg',
    imageAlt: 'FOJI FRIES Chilled Drinks',
    active: true,
    sortOrder: 5,
  },
];

export const MENU_CATEGORIES: Array<{ id: 'all' | MenuItem['category']; label: string }> = [
  { id: 'all', label: 'All Items' },
  { id: 'fries', label: 'Fries' },
  { id: 'loaded', label: 'Loaded Potato' },
  { id: 'drinks', label: 'Drinks' },
];
