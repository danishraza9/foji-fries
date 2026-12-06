import { useMemo, useState } from 'react';
import { RefreshCw, ShoppingBag, Store } from 'lucide-react';
import type { MenuCategory, PageId } from '@/types';
import { BRAND } from '@/config/brand';
import { MENU_CATEGORIES } from '@/data/menu';
import { formatPKR } from '@/lib/format';
import { useMenu } from '@/context/MenuContext';
import { useCart } from '@/context/CartContext';
import { ProductCard } from '@/components/ProductCard';

interface MenuPageProps {
  onNavigate: (page: PageId) => void;
}

export function MenuPage({ onNavigate }: MenuPageProps) {
  const { items, loading, refreshMenu } = useMenu();
  const { itemCount, total, openDrawer } = useCart();
  const [activeCategory, setActiveCategory] = useState<'all' | MenuCategory>('all');

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return items;
    return items.filter((item) => item.category === activeCategory);
  }, [items, activeCategory]);

  return (
    <div className="page-enter cafe-container py-10 sm:py-14">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-cream-border pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-burgundy-soft px-3.5 py-1 text-xs font-bold tracking-wide text-burgundy">
            <Store className="h-3.5 w-3.5" />
            {BRAND.pickupPolicy.headline} • {BRAND.pickupPolicy.hours}
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-charcoal sm:text-4xl lg:text-5xl">
            Official FOJI FRIES Menu
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-charcoal-muted sm:text-base">
            Every price is listed in Pakistani Rupees (PKR). Choose your flavour, drink type, and
            size, then add items to your cart for quick WhatsApp pickup ordering.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void refreshMenu()}
            className="cafe-btn-secondary px-4 py-2.5 text-xs"
            disabled={loading}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Menu</span>
          </button>
          {itemCount > 0 && (
            <button
              type="button"
              onClick={openDrawer}
              className="cafe-btn-primary px-4 py-2.5 text-xs"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>
                View Cart ({itemCount}) • {formatPKR(total)}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div
        className="mt-6 flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Filter menu by category"
      >
        {MENU_CATEGORIES.map((category) => {
          const active = activeCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(category.id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                active
                  ? 'bg-burgundy text-canvas shadow-sm'
                  : 'border border-cream-border bg-canvas text-charcoal-muted hover:border-gold hover:text-charcoal'
              }`}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      {/* Menu Grid */}
      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-[440px] animate-pulse rounded-2xl border border-cream-border bg-canvas"
              />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="cafe-card p-10 text-center">
            <h2 className="font-serif text-xl font-bold text-charcoal">
              No items available in this category
            </h2>
            <p className="mt-2 text-sm text-charcoal-muted">
              Try selecting another category or view all items.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="cafe-btn-primary mt-5"
            >
              Show All Menu Items
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

      {/* Floating Bottom Cart Summary Bar on Mobile/Tablet when items exist */}
      {itemCount > 0 && (
        <div className="sticky bottom-4 z-30 mt-10 flex flex-col items-stretch justify-between gap-3 rounded-2xl border border-burgundy/25 bg-charcoal p-4 text-canvas shadow-card-hover sm:flex-row sm:items-center sm:px-6">
          <div>
            <p className="text-xs font-medium text-gold-light">
              Pickup Cart • {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </p>
            <p className="font-serif text-lg font-bold text-canvas">
              Total: {formatPKR(total)}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={openDrawer}
              className="flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-canvas transition-colors hover:bg-white/20 sm:flex-none"
            >
              Edit Cart
            </button>
            <button
              type="button"
              onClick={() => onNavigate('checkout')}
              className="flex-1 rounded-xl bg-burgundy px-5 py-2.5 text-xs font-semibold text-canvas transition-colors hover:bg-burgundy-light sm:flex-none"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
