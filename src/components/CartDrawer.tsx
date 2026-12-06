import { useEffect, useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Store, Trash2, X } from 'lucide-react';
import { BRAND } from '@/config/brand';
import { formatPKR } from '@/lib/format';
import { useCart } from '@/context/CartContext';

interface CartDrawerProps {
  onProceedToCheckout: () => void;
  onContinueShopping: () => void;
}

export function CartDrawer({
  onProceedToCheckout,
  onContinueShopping,
}: CartDrawerProps) {
  const {
    items,
    itemCount,
    subtotal,
    total,
    isDrawerOpen,
    closeDrawer,
    incrementQuantity,
    decrementQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!isDrawerOpen) {
      setConfirmClear(false);
      return;
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', handleKey);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = originalOverflow;
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Your Pickup Cart"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-charcoal/50 backdrop-blur-[2px] transition-opacity"
        onClick={closeDrawer}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-canvas shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cream-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-burgundy/10 text-burgundy">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-charcoal">Your Cart</h2>
              <p className="text-xs text-charcoal-muted">
                {itemCount} {itemCount === 1 ? 'item' : 'items'} • Pickup Only
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cream-border text-charcoal-muted transition-colors hover:bg-cream hover:text-charcoal"
            aria-label="Close cart drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Pickup Policy Reminder */}
        <div className="flex items-center gap-2 border-b border-cream-border bg-cream/80 px-5 py-2.5 text-xs font-semibold text-burgundy">
          <Store className="h-4 w-4 shrink-0" />
          <span>{BRAND.pickupPolicy.headline}</span>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-10 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-cream text-charcoal-subtle">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="font-serif text-lg font-bold text-charcoal">Your cart is empty</h3>
              <p className="mt-1.5 max-w-xs text-sm text-charcoal-muted">
                Browse our Flavoured Fries, Cheese Fries, Pizza Fries, Loaded Potato, and Drinks
                to build your pickup order.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  onContinueShopping();
                }}
                className="cafe-btn-primary mt-6"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                const variantTags = [item.flavour, item.drinkType, item.size].filter(Boolean);
                return (
                  <li
                    key={item.cartKey}
                    className="rounded-2xl border border-cream-border bg-cream/40 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h4 className="font-serif text-base font-bold text-charcoal">
                          {item.name}
                        </h4>
                        {variantTags.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1.5">
                            {variantTags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-cream-border bg-canvas px-2 py-0.5 text-[11px] font-medium text-charcoal-muted"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                        <p className="mt-1.5 text-xs text-charcoal-muted">
                          {formatPKR(item.unitPrice)} each
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.cartKey)}
                        className="rounded-lg p-1.5 text-charcoal-subtle transition-colors hover:bg-burgundy/10 hover:text-burgundy"
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-cream-border/70 pt-3">
                      <div className="inline-flex items-center rounded-xl border border-cream-border bg-canvas">
                        <button
                          type="button"
                          onClick={() => decrementQuantity(item.cartKey)}
                          className="flex h-8 w-8 items-center justify-center text-charcoal transition-colors hover:bg-cream hover:text-burgundy"
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[2rem] text-center text-sm font-bold text-charcoal">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => incrementQuantity(item.cartKey)}
                          className="flex h-8 w-8 items-center justify-center text-charcoal transition-colors hover:bg-cream hover:text-burgundy"
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-burgundy">
                        {formatPKR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && (
          <div className="border-t border-cream-border bg-cream/60 px-5 py-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-charcoal-muted">
                <span>Subtotal</span>
                <span className="font-medium text-charcoal">{formatPKR(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-charcoal-muted">
                <span>Pickup Fee</span>
                <span className="font-medium text-emerald-700">Free (Pickup Only)</span>
              </div>
              <div className="flex items-center justify-between border-t border-cream-border pt-2 text-base font-bold text-charcoal">
                <span>Total (PKR)</span>
                <span className="text-burgundy">{formatPKR(total)}</span>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  onProceedToCheckout();
                }}
                className="cafe-btn-primary w-full"
              >
                <span>Proceed to Pickup Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    onContinueShopping();
                  }}
                  className="cafe-btn-secondary w-full py-2.5 text-xs"
                >
                  Continue Shopping
                </button>

                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-burgundy/25 bg-canvas px-3 py-2.5 text-xs font-semibold text-burgundy transition-colors hover:bg-burgundy-soft"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear Cart</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      clearCart();
                      setConfirmClear(false);
                    }}
                    className="inline-flex w-full items-center justify-center rounded-xl bg-burgundy px-3 py-2.5 text-xs font-semibold text-canvas transition-colors hover:bg-burgundy-dark"
                  >
                    Confirm Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
