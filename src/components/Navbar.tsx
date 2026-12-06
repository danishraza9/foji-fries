import { useState, useEffect } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { PageId } from '@/types';
import { BRAND } from '@/config/brand';
import { useCart } from '@/context/CartContext';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

const NAV_ITEMS: Array<{ id: PageId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'menu', label: 'Menu' },
  { id: 'gallery', label: 'Food Gallery' },
  { id: 'about', label: 'About Us' },
  { id: 'pickup', label: 'Pickup Info' },
  { id: 'contact', label: 'Contact Us' },
];

export function Navbar({ currentPage, onNavigate }: NavbarProps) {
  const { itemCount, openDrawer } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu when switching page
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentPage]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [mobileMenuOpen]);

  const handleLinkClick = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-cream-border/80 bg-canvas/95 backdrop-blur-md">
      <div className="cafe-container">
        <div className="flex h-16 items-center justify-between gap-3 sm:h-20">
          {/* Official Logo & Brand Name */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="group flex min-w-0 items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy/40 focus-visible:rounded-xl sm:gap-3"
            aria-label="FOJI FRIES Home"
          >
            <img
              src={BRAND.logoPath}
              alt={BRAND.logoAlt}
              className="h-11 w-11 shrink-0 rounded-full border border-cream-border bg-white object-cover shadow-soft transition-transform duration-200 group-hover:scale-[1.03] sm:h-12 sm:w-12"
              width={48}
              height={48}
            />
            <div className="min-w-0">
              <span className="block truncate font-serif text-lg font-bold tracking-tight text-burgundy sm:text-xl">
                {BRAND.name}
              </span>
              <span className="hidden truncate text-xs font-medium text-charcoal-muted sm:block">
                {BRAND.tagline}
              </span>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-burgundy/10 font-semibold text-burgundy'
                      : 'text-charcoal-muted hover:bg-cream hover:text-charcoal'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Cart + Order Now + Mobile Menu */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={openDrawer}
              className="relative inline-flex items-center gap-2 rounded-xl border border-cream-border bg-cream/70 px-3 py-2 text-sm font-semibold text-charcoal transition-all hover:border-burgundy/40 hover:bg-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy/40 sm:px-4 sm:py-2.5"
              aria-label={`Open shopping cart with ${itemCount} item${itemCount === 1 ? '' : 's'}`}
            >
              <ShoppingBag className="h-4 w-4 text-burgundy sm:h-5 sm:w-5" />
              <span className="hidden sm:inline">Cart</span>
              <span
                className={`inline-flex min-w-[1.35rem] items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold leading-none ${
                  itemCount > 0
                    ? 'bg-burgundy text-canvas'
                    : 'bg-cream-dark text-charcoal-muted'
                }`}
              >
                {itemCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleLinkClick('menu')}
              className="hidden rounded-xl bg-burgundy px-4 py-2.5 text-sm font-semibold text-canvas shadow-sm transition-colors hover:bg-burgundy-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy/40 md:inline-flex"
            >
              Order Pickup
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cream-border bg-canvas text-charcoal transition-colors hover:bg-cream focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy/40 lg:hidden"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-cream-border bg-canvas lg:hidden">
          <nav
            className="cafe-container flex flex-col gap-1 py-4"
            aria-label="Mobile navigation"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLinkClick(item.id)}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-left text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-burgundy/10 font-semibold text-burgundy'
                      : 'text-charcoal hover:bg-cream'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span>{item.label}</span>
                  {isActive && <span className="h-2 w-2 rounded-full bg-burgundy" />}
                </button>
              );
            })}

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-cream-border pt-3">
              <button
                type="button"
                onClick={() => handleLinkClick('checkout')}
                className="cafe-btn-primary w-full py-2.5 text-sm"
              >
                Checkout ({itemCount})
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('admin')}
                className="cafe-btn-secondary w-full py-2.5 text-sm"
              >
                Admin
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
