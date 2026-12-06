import { Router, type Request, type Response } from 'express';
import { OFFICIAL_MENU_CATALOG, type ServerMenuItem } from '../data/officialMenu.js';
import { requireAuthorizedAdmin } from '../middleware/auth.js';
import { allMenuItems, saveMenuItem, setMenuActive } from '../config/sqlite.js';

export async function loadAuthoritativeMenuCatalog(): Promise<{
  items: ServerMenuItem[];
  source: 'sqlite' | 'official_catalog';
}> {
  return { items: allMenuItems(), source: 'sqlite' };
}

function sanitizeMenuPayload(raw: Record<string, unknown>): Omit<ServerMenuItem, 'id'> | null {
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const category = raw.category;
  if (!name || (category !== 'fries' && category !== 'loaded' && category !== 'drinks')) {
    return null;
  }

  const description = typeof raw.description === 'string' ? raw.description.trim() : '';
  const active = typeof raw.active === 'boolean' ? raw.active : true;
  const sortOrder =
    typeof raw.sortOrder === 'number' && Number.isFinite(raw.sortOrder) ? raw.sortOrder : 10;

  const item: Omit<ServerMenuItem, 'id'> = {
    name,
    category,
    description,
    active,
    sortOrder,
  };

  if (typeof raw.badge === 'string' && raw.badge.trim()) {
    item.badge = raw.badge.trim();
  }
  if (typeof raw.imageUrl === 'string' && raw.imageUrl.trim()) {
    item.imageUrl = raw.imageUrl.trim();
  }
  if (typeof raw.imageAlt === 'string' && raw.imageAlt.trim()) {
    item.imageAlt = raw.imageAlt.trim();
  }

  if (Array.isArray(raw.sizes) && raw.sizes.length > 0) {
    const validSizes = raw.sizes
      .filter(
        (s): s is { label: string; price: number } =>
          Boolean(
            s &&
              typeof s === 'object' &&
              typeof (s as { label?: unknown }).label === 'string' &&
              (s as { label: string }).label.trim().length > 0 &&
              typeof (s as { price?: unknown }).price === 'number' &&
              (s as { price: number }).price > 0
          )
      )
      .map((s) => ({ label: s.label.trim(), price: Math.round(s.price) }));

    if (validSizes.length === 0) return null;
    item.sizes = validSizes;
  } else if (typeof raw.fixedPrice === 'number' && raw.fixedPrice > 0) {
    item.fixedPrice = Math.round(raw.fixedPrice);
  } else {
    return null;
  }

  if (Array.isArray(raw.flavours) && raw.flavours.length > 0) {
    const flavours = raw.flavours
      .filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
      .map((f) => f.trim());
    if (flavours.length > 0) item.flavours = flavours;
  }

  if (Array.isArray(raw.drinkTypes) && raw.drinkTypes.length > 0) {
    const drinkTypes = raw.drinkTypes
      .filter((d): d is string => typeof d === 'string' && d.trim().length > 0)
      .map((d) => d.trim());
    if (drinkTypes.length > 0) item.drinkTypes = drinkTypes;
  }

  return item;
}

export function createMenuRouter(): Router {
  const router = Router();

  // Public Menu Endpoint (active items only)
  router.get('/menu', async (_req: Request, res: Response) => {
    const { items, source } = await loadAuthoritativeMenuCatalog();
    const activeItems = items
      .filter((item) => item.active)
      .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    res.json({ items: activeItems, source });
  });

  // Admin: Fetch ALL menu items (including deactivated)
  router.get('/admin/menu', requireAuthorizedAdmin, async (_req: Request, res: Response) => {
    const { items, source } = await loadAuthoritativeMenuCatalog();
    const sorted = [...items].sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    res.json({ items: sorted, source });
  });

  // Admin: Restore the official catalog into SQLite
  router.post(
    '/admin/menu/seed',
    requireAuthorizedAdmin,
    async (_req: Request, res: Response) => {
      try {
        for (const item of OFFICIAL_MENU_CATALOG) {
          const { id, ...data } = item;
          saveMenuItem(id, data);
        }
        res.json({ count: OFFICIAL_MENU_CATALOG.length, items: OFFICIAL_MENU_CATALOG });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to seed official menu.',
        });
      }
    }
  );

  // Admin: Create new menu item
  router.post('/admin/menu', requireAuthorizedAdmin, async (req: Request, res: Response) => {
    const sanitized = sanitizeMenuPayload((req.body || {}) as Record<string, unknown>);
    if (!sanitized) {
      res.status(400).json({
        error: 'Invalid menu item payload. Name, category, and valid PKR pricing are required.',
      });
      return;
    }

    try {
      const slug = sanitized.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const docId = slug ? `${slug}-${Date.now().toString(36)}` : `menu-${Date.now().toString(36)}`;
      saveMenuItem(docId, sanitized);
      res.status(201).json({ item: { id: docId, ...sanitized } });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to create menu item.',
      });
    }
  });

  // Admin: Update existing menu item
  router.put('/admin/menu/:id', requireAuthorizedAdmin, async (req: Request, res: Response) => {
    const itemId = req.params.id?.trim();
    if (!itemId) {
      res.status(400).json({ error: 'Menu item ID is required.' });
      return;
    }

    const sanitized = sanitizeMenuPayload((req.body || {}) as Record<string, unknown>);
    if (!sanitized) {
      res.status(400).json({
        error: 'Invalid menu item payload. Name, category, and valid PKR pricing are required.',
      });
      return;
    }

    try {
      saveMenuItem(itemId, sanitized);
      res.json({ item: { id: itemId, ...sanitized } });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to update menu item.',
      });
    }
  });

  // Admin: Toggle active / deactivated state
  router.patch(
    '/admin/menu/:id/active',
    requireAuthorizedAdmin,
    async (req: Request, res: Response) => {
      const itemId = req.params.id?.trim();
      const active = (req.body as { active?: unknown })?.active;
      if (!itemId || typeof active !== 'boolean') {
        res.status(400).json({ error: 'Valid item ID and boolean active status are required.' });
        return;
      }

      try {
        const updated = setMenuActive(itemId, active);
        if (!updated) { res.status(404).json({ error: 'Menu item not found.' }); return; }
        const { id: _id, ...data } = updated;
        res.json({ item: { id: updated.id, ...data } });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Failed to toggle menu item status.',
        });
      }
    }
  );

  return router;
}
