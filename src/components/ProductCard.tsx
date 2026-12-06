import { useState, useMemo } from 'react';
import { AlertCircle, Check, CupSoda, Flame, Plus, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import type { MenuItem } from '@/types';
import { BRAND } from '@/config/brand';
import { formatPKR } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';

interface ProductCardProps {
  item: MenuItem;
}

/**
 * Premium restaurant-style product card with interactive size, flavour, and drink type selection.
 * Validates all required selections before adding to the persistent cart.
 */
export function ProductCard({ item }: ProductCardProps) {
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const hasSizes = Boolean(item.sizes && item.sizes.length > 0);
  const hasFlavours = Boolean(item.flavours && item.flavours.length > 0);
  const hasDrinkTypes = Boolean(item.drinkTypes && item.drinkTypes.length > 0);

  // Start with clear selection state: default size to first option for convenience,
  // while letting customers actively choose flavours/drink types and validating before adding.
  const [selectedSize, setSelectedSize] = useState<string>(
    hasSizes && item.sizes ? item.sizes[0].label : ''
  );
  const [selectedFlavour, setSelectedFlavour] = useState<string>('');
  const [selectedDrinkType, setSelectedDrinkType] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [imageLoadFailed, setImageLoadFailed] = useState(false);

  const displayPrice = useMemo(() => {
    if (hasSizes && item.sizes) {
      const matched = item.sizes.find((s) => s.label === selectedSize);
      return matched ? matched.price : item.sizes[0].price;
    }
    return item.fixedPrice ?? 0;
  }, [hasSizes, item.sizes, item.fixedPrice, selectedSize]);

  const handleAdd = () => {
    setValidationError(null);

    const result = addToCart(item, {
      size: hasSizes ? selectedSize : undefined,
      flavour: hasFlavours ? selectedFlavour : undefined,
      drinkType: hasDrinkTypes ? selectedDrinkType : undefined,
      quantity: 1,
    });

    if (!result.ok) {
      setValidationError(result.error || 'Please complete your selection.');
      showToast({
        type: 'error',
        title: 'Selection required',
        description: result.error,
      });
      return;
    }

    const details = [selectedFlavour, selectedDrinkType, selectedSize]
      .filter(Boolean)
      .join(' • ');

    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);

    showToast({
      type: 'success',
      title: `Added ${item.name}`,
      description: details
        ? `${details} (${formatPKR(displayPrice)}) added to cart.`
        : `${formatPKR(displayPrice)} added to cart.`,
    });
  };

  const CategoryIcon =
    item.category === 'drinks'
      ? CupSoda
      : item.category === 'loaded'
        ? UtensilsCrossed
        : Flame;

  const showGenuineImage = Boolean(item.imageUrl && !imageLoadFailed);

  return (
    <article className="cafe-card group flex h-full flex-col overflow-hidden hover:border-gold/70 hover:shadow-card-hover">
      {/* Visual Header: Shows genuine FOJI product photo if provided, otherwise refined branded card header */}
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-cream-border bg-gradient-to-br from-cream via-canvas to-gold-light/40">
        {showGenuineImage ? (
          <img
            src={item.imageUrl}
            alt={item.imageAlt || `${BRAND.name} ${item.name}`}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
            onError={() => setImageLoadFailed(true)}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-5 text-center">
            <div className="relative mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-gold/50 bg-canvas shadow-soft">
              <img
                src={BRAND.logoPath}
                alt={BRAND.logoAlt}
                className="h-14 w-14 rounded-full object-cover opacity-95"
                loading="lazy"
              />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-cream-border bg-canvas/90 px-3 py-1 text-xs font-medium text-charcoal-muted">
              <CategoryIcon className="h-3.5 w-3.5 text-burgundy" />
              <span>Freshly Prepared to Order</span>
            </div>
          </div>
        )}

        {/* Top Badges */}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          {item.badge && (
            <span className="rounded-full border border-cream-border/80 bg-canvas/95 px-3 py-1 text-xs font-semibold text-burgundy shadow-sm backdrop-blur-sm">
              {item.badge}
            </span>
          )}
          <span className="ml-auto rounded-full bg-charcoal/90 px-3 py-1 text-xs font-bold text-canvas shadow-sm">
            {formatPKR(displayPrice)}
          </span>
        </div>
      </div>

      {/* Product Body & Interactive Selectors */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-xl font-bold text-charcoal">{item.name}</h3>
          <span className="shrink-0 text-base font-bold text-burgundy">
            {formatPKR(displayPrice)}
          </span>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">{item.description}</p>

        <div className="mt-5 flex-1 space-y-4">
          {/* Flavour Selector (Flavoured Fries) */}
          {hasFlavours && item.flavours && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                  Choose Flavour <span className="text-burgundy">*</span>
                </span>
                {selectedFlavour && (
                  <span className="text-xs font-semibold text-burgundy">{selectedFlavour}</span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={`${item.name} flavour`}>
                {item.flavours.map((flavour) => {
                  const active = selectedFlavour === flavour;
                  return (
                    <button
                      key={flavour}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setSelectedFlavour(flavour);
                        setValidationError(null);
                      }}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                        active
                          ? 'border-burgundy bg-burgundy text-canvas shadow-sm'
                          : 'border-cream-border bg-cream/60 text-charcoal hover:border-gold hover:bg-cream'
                      }`}
                    >
                      {flavour}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Drink Type Selector (Drinks) */}
          {hasDrinkTypes && item.drinkTypes && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                  Choose Drink Type <span className="text-burgundy">*</span>
                </span>
                {selectedDrinkType && (
                  <span className="text-xs font-semibold text-burgundy">{selectedDrinkType}</span>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={`${item.name} type`}>
                {item.drinkTypes.map((drinkType) => {
                  const active = selectedDrinkType === drinkType;
                  return (
                    <button
                      key={drinkType}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setSelectedDrinkType(drinkType);
                        setValidationError(null);
                      }}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                        active
                          ? 'border-burgundy bg-burgundy text-canvas shadow-sm'
                          : 'border-cream-border bg-cream/60 text-charcoal hover:border-gold hover:bg-cream'
                      }`}
                    >
                      {drinkType}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Selector (when applicable) */}
          {hasSizes && item.sizes ? (
            <div>
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
                Select Size <span className="text-burgundy">*</span>
              </span>
              <div
                className={`grid gap-2 ${
                  item.sizes.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
                }`}
                role="radiogroup"
                aria-label={`${item.name} size`}
              >
                {item.sizes.map((sizeOption) => {
                  const active = selectedSize === sizeOption.label;
                  return (
                    <button
                      key={sizeOption.label}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setSelectedSize(sizeOption.label);
                        setValidationError(null);
                      }}
                      className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-all ${
                        active
                          ? 'border-burgundy bg-burgundy/10 text-burgundy ring-1 ring-burgundy/30'
                          : 'border-cream-border bg-canvas text-charcoal hover:border-gold hover:bg-cream/60'
                      }`}
                    >
                      <span className="whitespace-nowrap text-xs font-semibold">
                        {sizeOption.label}
                      </span>
                      <span className="mt-0.5 whitespace-nowrap text-xs font-bold">
                        {formatPKR(sizeOption.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-cream-border bg-cream/50 px-3.5 py-2.5 text-xs text-charcoal-muted">
              Standard Serving • <strong className="text-charcoal">{formatPKR(displayPrice)}</strong>
            </div>
          )}
        </div>

        {/* Inline Validation Error */}
        {validationError && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-burgundy/30 bg-burgundy-soft px-3 py-2 text-xs font-medium text-burgundy"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Add to Cart Button */}
        <button
          type="button"
          onClick={handleAdd}
          className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-burgundy/40 focus:ring-offset-2 focus:ring-offset-canvas ${
            justAdded
              ? 'bg-emerald-700 text-white'
              : 'bg-burgundy text-canvas hover:bg-burgundy-dark active:scale-[0.99]'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="h-4 w-4" />
              <span>Added to Cart</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              <span>Add to Cart {formatPKR(displayPrice)}</span>
              <Plus className="h-3.5 w-3.5 opacity-80" />
            </>
          )}
        </button>
      </div>
    </article>
  );
}
