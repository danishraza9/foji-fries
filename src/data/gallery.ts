import type { GalleryPhoto } from '@/types';
import { BRAND } from '@/config/brand';

/**
 * FOJI FRIES Food Gallery Manifest
 *
 * Brand rule: NEVER use random stock food photos pretending to be FOJI FRIES products.
 * - Item 1 uses the uploaded official FOJI FRIES brand emblem.
 * - Remaining product slots leave `src` unset until genuine files are detected in
 *   `public/assets/gallery/` (via `/api/gallery`) or linked in the Admin Dashboard —
 *   guaranteeing zero 404 image errors in the browser console.
 */
export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'official-emblem',
    title: 'Official FOJI FRIES Emblem',
    caption: 'FOJI FRIES — Crispy Bites, Happy Vibes! Official brand mark.',
    category: 'Brand',
    src: BRAND.logoPath,
    alt: BRAND.logoAlt,
    isOfficialPhoto: true,
  },
  {
    id: 'gallery-flavoured-fries',
    title: 'Flavoured Fries',
    caption: 'Malai Boti, Tikka, Afghani & Spicy — Small Rs. 200 / Large Rs. 350.',
    category: 'Fries',
    alt: 'Genuine FOJI FRIES Flavoured Fries photograph',
    isOfficialPhoto: false,
    expectedFilename: 'public/assets/gallery/flavoured-fries.jpg',
  },
  {
    id: 'gallery-cheese-fries',
    title: 'Cheese Fries',
    caption: 'Warm crispy fries topped with rich melted cheese — Small Rs. 400 / Large Rs. 500.',
    category: 'Fries',
    alt: 'Genuine FOJI FRIES Cheese Fries photograph',
    isOfficialPhoto: false,
    expectedFilename: 'public/assets/gallery/cheese-fries.jpg',
  },
  {
    id: 'gallery-pizza-fries',
    title: 'Pizza Fries',
    caption: 'Hearty pizza-style topped crispy fries — Small Rs. 550 / Large Rs. 700.',
    category: 'Fries',
    alt: 'Genuine FOJI FRIES Pizza Fries photograph',
    isOfficialPhoto: false,
    expectedFilename: 'public/assets/gallery/pizza-fries.jpg',
  },
  {
    id: 'gallery-loaded-potato',
    title: 'Loaded Potato',
    caption: 'Our signature hearty Loaded Potato — Rs. 500.',
    category: 'Loaded',
    alt: 'Genuine FOJI FRIES Loaded Potato photograph',
    isOfficialPhoto: false,
    expectedFilename: 'public/assets/gallery/loaded-potato.jpg',
  },
  {
    id: 'gallery-drinks',
    title: 'Chilled Drinks',
    caption: 'Black, White & Orange drinks — Regular Rs. 100, 345ml Rs. 120, 500ml Rs. 150.',
    category: 'Drinks',
    alt: 'Genuine FOJI FRIES Drinks photograph',
    isOfficialPhoto: false,
    expectedFilename: 'public/assets/gallery/drinks.jpg',
  },
];
