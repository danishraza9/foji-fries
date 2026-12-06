import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { MenuItem } from '@/types';
import { OFFICIAL_MENU_ITEMS } from '@/data/menu';
import { fetchPublicMenu } from '@/lib/api';

interface MenuContextValue {
  items: MenuItem[];
  loading: boolean;
  source: 'sqlite' | 'official_catalog';
  error: string | null;
  refreshMenu: () => Promise<void>;
}

const MenuContext = createContext<MenuContextValue | undefined>(undefined);

export function MenuProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<MenuItem[]>(OFFICIAL_MENU_ITEMS);
  const [loading, setLoading] = useState<boolean>(true);
  const [source, setSource] = useState<'sqlite' | 'official_catalog'>('official_catalog');
  const [error, setError] = useState<string | null>(null);

  const refreshMenu = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchPublicMenu();
      if (Array.isArray(response.items) && response.items.length > 0) {
        const sorted = [...response.items]
          .filter((item) => item.active)
          .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
        setItems(sorted.length > 0 ? sorted : OFFICIAL_MENU_ITEMS);
        setSource(response.source);
      } else {
        setItems(OFFICIAL_MENU_ITEMS);
        setSource('official_catalog');
      }
    } catch {
      // Gracefully keep the official FOJI FRIES menu available even if backend isn't running
      setItems(OFFICIAL_MENU_ITEMS);
      setSource('official_catalog');
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshMenu();
  }, [refreshMenu]);

  return (
    <MenuContext.Provider value={{ items, loading, source, error, refreshMenu }}>
      {children}
    </MenuContext.Provider>
  );
}

export function useMenu(): MenuContextValue {
  const ctx = useContext(MenuContext);
  if (!ctx) {
    throw new Error('useMenu must be used within MenuProvider');
  }
  return ctx;
}
