import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, MenuItem } from '@/types';
import { useMenu } from '@/context/MenuContext';

const CART_STORAGE_KEY = 'foji_fries_cart_v1';

export interface AddToCartSelection {
  size?: string;
  flavour?: string;
  drinkType?: string;
  quantity?: number;
}

export interface AddToCartResult {
  ok: boolean;
  error?: string;
  addedItem?: CartItem;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  total: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (product: MenuItem, selection: AddToCartSelection) => AddToCartResult;
  incrementQuantity: (cartKey: string) => void;
  decrementQuantity: (cartKey: string) => void;
  removeItem: (cartKey: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function loadStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(
          item &&
            typeof item.cartKey === 'string' &&
            typeof item.productId === 'string' &&
            typeof item.name === 'string' &&
            typeof item.unitPrice === 'number' &&
            item.unitPrice > 0 &&
            typeof item.quantity === 'number' &&
            item.quantity > 0
        )
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { items: liveMenuItems } = useMenu();
  const [items, setItems] = useState<CartItem[]>(() => loadStoredCart());
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Reconcile stored cart unit prices with authoritative live menu prices
  useEffect(() => {
    if (liveMenuItems.length === 0) return;
    const menuMap = new Map(liveMenuItems.map((m) => [m.id, m]));
    setItems((prev) => {
      let changed = false;
      const next = prev.map((cartItem) => {
        const product = menuMap.get(cartItem.productId);
        if (!product) return cartItem;
        let authoritativePrice = cartItem.unitPrice;
        if (product.sizes && product.sizes.length > 0 && cartItem.size) {
          const matchedSize = product.sizes.find((s) => s.label === cartItem.size);
          if (matchedSize) authoritativePrice = matchedSize.price;
        } else if (typeof product.fixedPrice === 'number' && product.fixedPrice > 0) {
          authoritativePrice = product.fixedPrice;
        }
        if (authoritativePrice !== cartItem.unitPrice || product.name !== cartItem.name) {
          changed = true;
          return { ...cartItem, name: product.name, unitPrice: authoritativePrice };
        }
        return cartItem;
      });
      return changed ? next : prev;
    });
  }, [liveMenuItems]);

  // Sync cart across tabs when localStorage changes
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) {
        setItems(loadStoredCart());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [items]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addToCart = useCallback(
    (product: MenuItem, selection: AddToCartSelection): AddToCartResult => {
      if (!product.active) {
        return { ok: false, error: 'This item is currently unavailable.' };
      }

      // Validate required flavour selection
      if (product.flavours && product.flavours.length > 0) {
        if (!selection.flavour || !product.flavours.includes(selection.flavour)) {
          return { ok: false, error: 'Please select a flavour before adding to cart.' };
        }
      }

      // Validate required drink type selection
      if (product.drinkTypes && product.drinkTypes.length > 0) {
        if (!selection.drinkType || !product.drinkTypes.includes(selection.drinkType)) {
          return { ok: false, error: 'Please select a drink type (Black, White, or Orange).' };
        }
      }

      // Validate size & compute authoritative price
      let unitPrice = 0;
      let selectedSize: string | undefined;

      if (product.sizes && product.sizes.length > 0) {
        const matchedSize = product.sizes.find((s) => s.label === selection.size);
        if (!matchedSize) {
          return { ok: false, error: 'Please select a size before adding to cart.' };
        }
        selectedSize = matchedSize.label;
        unitPrice = matchedSize.price;
      } else if (typeof product.fixedPrice === 'number' && product.fixedPrice > 0) {
        unitPrice = product.fixedPrice;
      } else {
        return { ok: false, error: 'Invalid product pricing configuration.' };
      }

      const quantity = Math.max(1, Math.min(50, Math.floor(selection.quantity ?? 1)));
      const cartKey = [
        product.id,
        selectedSize ?? 'standard',
        selection.flavour ?? 'none',
        selection.drinkType ?? 'none',
      ].join('::');

      const newItem: CartItem = {
        cartKey,
        productId: product.id,
        name: product.name,
        category: product.category,
        size: selectedSize,
        flavour: selection.flavour,
        drinkType: selection.drinkType,
        unitPrice,
        quantity,
        imageUrl: product.imageUrl,
      };

      setItems((prev) => {
        const existingIndex = prev.findIndex((i) => i.cartKey === cartKey);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            unitPrice,
            quantity: Math.min(50, updated[existingIndex].quantity + quantity),
          };
          return updated;
        }
        return [...prev, newItem];
      });

      return { ok: true, addedItem: newItem };
    },
    []
  );

  const incrementQuantity = useCallback((cartKey: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.cartKey === cartKey
          ? { ...item, quantity: Math.min(50, item.quantity + 1) }
          : item
      )
    );
  }, []);

  const decrementQuantity = useCallback((cartKey: string) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((cartKey: string) => {
    setItems((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const { itemCount, subtotal } = useMemo(() => {
    return items.reduce(
      (acc, item) => ({
        itemCount: acc.itemCount + item.quantity,
        subtotal: acc.subtotal + item.unitPrice * item.quantity,
      }),
      { itemCount: 0, subtotal: 0 }
    );
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount,
      subtotal,
      total: subtotal, // Pickup Only — zero delivery fees
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addToCart,
      incrementQuantity,
      decrementQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      itemCount,
      subtotal,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addToCart,
      incrementQuantity,
      decrementQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
