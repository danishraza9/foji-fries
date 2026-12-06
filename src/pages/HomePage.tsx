import { ArrowRight, Clock, Flame, MessageCircle, Sparkles, Store, UtensilsCrossed } from 'lucide-react';
import type { PageId } from '@/types';
import { BRAND } from '@/config/brand';
import { useMenu } from '@/context/MenuContext';
import { ProductCard } from '@/components/ProductCard';
import { PickupNoticeCard } from '@/components/PickupNoticeCard';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { items, loading } = useMenu();
  const featuredItems = items.slice(0, 3);

  return (
    <div className="page-enter">
      {/* Hero Section — Premium Casual Food-Café Aesthetic */}
      <section className="relative overflow-hidden border-b border-cream-border bg-gradient-to-b from-canvas via-cream to-cream-dark/40">
        <div className="cafe-container py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Copy */}
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-burgundy/25 bg-burgundy-soft px-4 py-1.5 text-xs font-bold tracking-wide text-burgundy">
                <Store className="h-3.5 w-3.5 shrink-0" />
                <span>{BRAND.pickupPolicy.headline}</span>
              </div>

              <div className="space-y-3">
                <h1 className="font-serif text-4xl font-bold leading-[1.12] tracking-tight text-charcoal sm:text-5xl lg:text-6xl">
                  Freshly Made Fries,{' '}
                  <span className="text-burgundy">Warm Flavours</span> &amp;{' '}
                  <span className="italic text-charcoal">Happy Vibes.</span>
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-charcoal-muted sm:text-lg">
                  Welcome to <strong className="text-charcoal">{BRAND.name}</strong> —{' '}
                  <em>{BRAND.tagline}</em> Enjoy crisp Flavoured Fries in Malai Boti, Tikka,
                  Afghani, and Spicy, indulgent Cheese &amp; Pizza Fries, hearty Loaded Potato, and
                  chilled Drinks — prepared fresh for counter pickup.
                </p>
              </div>

              {/* Operating Hours Pill */}
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="inline-flex items-center gap-2 rounded-xl border border-cream-border bg-canvas px-4 py-2.5 font-semibold text-charcoal shadow-soft">
                  <Clock className="h-4 w-4 text-burgundy" />
                  <span>Pickup Hours: {BRAND.pickupPolicy.hours}</span>
                </span>
                <span className="inline-flex items-center gap-2 rounded-xl border border-gold/40 bg-gold-light/35 px-4 py-2.5 font-medium text-charcoal">
                  <Sparkles className="h-4 w-4 text-gold-dark" />
                  <span>Starting from Rs. 100</span>
                </span>
              </div>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="cafe-btn-primary px-6 py-3.5 text-base"
                >
                  <span>Explore Official Menu</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('pickup')}
                  className="cafe-btn-secondary px-6 py-3.5 text-base"
                >
                  <span>Pickup Info &amp; Map</span>
                </button>
              </div>
            </div>

            {/* Official Logo Presentation Card */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-sm rounded-3xl border border-cream-border bg-canvas p-6 shadow-card sm:p-8">
                <div className="flex flex-col items-center text-center">
                  <div className="overflow-hidden rounded-full border-4 border-cream bg-white p-1.5 shadow-md">
                    <img
                      src={BRAND.logoPath}
                      alt={BRAND.logoAlt}
                      className="h-48 w-48 rounded-full object-cover sm:h-56 sm:w-56"
                      width={224}
                      height={224}
                    />
                  </div>
                  <p className="mt-5 font-serif text-2xl font-bold text-burgundy">
                    {BRAND.name}
                  </p>
                  <p className="mt-1 text-sm font-medium text-charcoal-muted">
                    {BRAND.tagline}
                  </p>

                  <div className="mt-5 grid w-full grid-cols-2 gap-2.5 border-t border-cream-border pt-5 text-left text-xs">
                    <div className="rounded-xl bg-cream/70 p-3">
                      <span className="block font-semibold text-charcoal">Service Mode</span>
                      <span className="mt-0.5 block font-bold text-burgundy">Pickup Only</span>
                    </div>
                    <div className="rounded-xl bg-cream/70 p-3">
                      <span className="block font-semibold text-charcoal">Hours</span>
                      <span className="mt-0.5 block font-bold text-charcoal">
                        {BRAND.pickupPolicy.hours}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Signature Highlights Strip */}
      <section className="cafe-container py-10 sm:py-12">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="cafe-card p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-burgundy/10 text-burgundy">
              <Flame className="h-5 w-5" />
            </div>
            <h2 className="mt-3.5 font-serif text-lg font-bold text-charcoal">
              Four Signature Flavours
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-charcoal-muted">
              Choose Malai Boti, Tikka, Afghani, or Spicy tossed over crisp golden fries in Small
              or Large portions.
            </p>
          </div>

          <div className="cafe-card p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/25 text-gold-dark">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <h2 className="mt-3.5 font-serif text-lg font-bold text-charcoal">
              Cheesy, Pizza &amp; Loaded
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-charcoal-muted">
              Rich Cheese Fries, savoury Pizza Fries, and our hearty single-portion Loaded Potato —
              paired with chilled drinks.
            </p>
          </div>

          <div className="cafe-card p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-burgundy/10 text-burgundy">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h2 className="mt-3.5 font-serif text-lg font-bold text-charcoal">
              Easy WhatsApp Pickup
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-charcoal-muted">
              Build your cart online, review your PKR total, and send your pickup request directly
              to our WhatsApp for confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Menu Section */}
      <section className="cafe-container py-6 sm:py-10">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-burgundy">
              Crafted to Order
            </span>
            <h2 className="mt-1 font-serif text-3xl font-bold text-charcoal sm:text-4xl">
              Popular From Our Menu
            </h2>
            <p className="mt-2 max-w-xl text-sm text-charcoal-muted sm:text-base">
              Select your flavour and size right here to add straight to your pickup cart, or view
              the full FOJI FRIES menu including Loaded Potato and chilled Drinks.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="cafe-btn-secondary shrink-0 self-start sm:self-auto"
          >
            <span>View Full Menu</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-[420px] animate-pulse rounded-2xl border border-cream-border bg-canvas"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredItems.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {/* Pickup Policy Callout */}
      <section className="cafe-container py-8 sm:py-10">
        <PickupNoticeCard />
      </section>

      {/* Gallery & About Split Banner */}
      <section className="cafe-container py-8 sm:py-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="cafe-card flex flex-col justify-between p-6 sm:p-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-burgundy">
                Our Story
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold text-charcoal sm:text-3xl">
                {BRAND.tagline}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-charcoal-muted sm:text-base">
                FOJI FRIES is built around a simple promise: warm, crisp fries packed with generous
                flavour and served with a welcoming smile. Whether you crave smoky Tikka, creamy
                Malai Boti, savoury Pizza Fries, or a hearty Loaded Potato, every box is made fresh
                for your evening cravings.
              </p>
            </div>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="cafe-btn-secondary"
              >
                <span>Read About Us</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="cafe-card flex flex-col justify-between bg-gradient-to-br from-canvas to-gold-light/25 p-6 sm:p-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-burgundy">
                Food Gallery
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold text-charcoal sm:text-3xl">
                Authentic FOJI FRIES Showcase
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-charcoal-muted sm:text-base">
                Explore our official Food Gallery dedicated exclusively to genuine FOJI FRIES
                brand visuals and product photography — with a full-screen lightbox viewer.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('gallery')}
                className="cafe-btn-primary"
              >
                <span>Open Food Gallery</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="cafe-btn-secondary"
              >
                <span>Contact Us</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
