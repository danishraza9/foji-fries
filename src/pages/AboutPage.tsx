import { ArrowRight, CupSoda, Flame, HeartHandshake, Sparkles, UtensilsCrossed } from 'lucide-react';
import type { PageId } from '@/types';
import { BRAND } from '@/config/brand';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

/**
 * Friendly, professional introduction to FOJI FRIES.
 * Focuses on fries varieties, flavours, and a welcoming food experience without inventing history or awards.
 */
export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="page-enter cafe-container py-10 sm:py-14">
      {/* Header Card */}
      <div className="cafe-card overflow-hidden p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-light/60 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-charcoal">
              <Sparkles className="h-3.5 w-3.5 text-burgundy" />
              About {BRAND.name}
            </span>
            <h1 className="font-serif text-3xl font-bold text-charcoal sm:text-4xl lg:text-5xl">
              {BRAND.tagline}
            </h1>
            <p className="text-base leading-relaxed text-charcoal-muted">
              Welcome to <strong className="text-charcoal">{BRAND.name}</strong> — a warm,
              welcoming Pakistani fast-food spot dedicated to crisp golden fries, rich comforting
              toppings, and bold local flavours made fresh for every pickup order.
            </p>
            <p className="text-base leading-relaxed text-charcoal-muted">
              Whether you are stopping by with friends for an evening snack or picking up a late-night
              treat between <strong className="text-charcoal">{BRAND.pickupPolicy.hours}</strong>,
              our goal is simple: serve every portion hot, flavourful, and full of happy vibes.
            </p>
          </div>

          <div className="flex justify-center lg:col-span-4">
            <div className="rounded-full border-4 border-cream bg-white p-2 shadow-card">
              <img
                src={BRAND.logoPath}
                alt={BRAND.logoAlt}
                className="h-44 w-44 rounded-full object-cover sm:h-52 sm:w-52"
                width={208}
                height={208}
              />
            </div>
          </div>
        </div>
      </div>

      {/* What We Serve */}
      <section className="mt-12">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-burgundy">
            Crafted For Flavour
          </span>
          <h2 className="mt-1.5 font-serif text-2xl font-bold text-charcoal sm:text-3xl">
            What Makes FOJI FRIES Special
          </h2>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="cafe-card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-burgundy/10 text-burgundy">
              <Flame className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-serif text-xl font-bold text-charcoal">
              Four Distinct Fries Flavours
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
              Our Flavoured Fries celebrate beloved local taste profiles — creamy{' '}
              <strong className="text-charcoal">Malai Boti</strong>, smoky{' '}
              <strong className="text-charcoal">Tikka</strong>, rich{' '}
              <strong className="text-charcoal">Afghani</strong>, and bold{' '}
              <strong className="text-charcoal">Spicy</strong> — served in Small and Large portions.
            </p>
          </div>

          <div className="cafe-card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/25 text-gold-dark">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-serif text-xl font-bold text-charcoal">
              Cheese, Pizza &amp; Loaded Comfort
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
              Craving something extra hearty? Enjoy our velvety{' '}
              <strong className="text-charcoal">Cheese Fries</strong>, savoury{' '}
              <strong className="text-charcoal">Pizza Fries</strong>, or our signature single-portion{' '}
              <strong className="text-charcoal">Loaded Potato</strong>.
            </p>
          </div>

          <div className="cafe-card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-burgundy/10 text-burgundy">
              <CupSoda className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-serif text-xl font-bold text-charcoal">
              Chilled Drinks to Complete Every Bite
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
              Pair your fries with chilled <strong className="text-charcoal">Black</strong>,{' '}
              <strong className="text-charcoal">White</strong>, or{' '}
              <strong className="text-charcoal">Orange</strong> drinks available in Regular, 345ml,
              and 500ml options.
            </p>
          </div>

          <div className="cafe-card p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/25 text-gold-dark">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-serif text-xl font-bold text-charcoal">
              Fresh Pickup Experience
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-charcoal-muted">
              Because we operate on a <strong className="text-charcoal">Pickup Only</strong> model,
              your fries go straight from our kitchen to your hands while they are still crisp and
              piping hot.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-2xl border border-cream-border bg-canvas p-6 text-center shadow-soft sm:flex-row sm:p-8 sm:text-left">
        <div>
          <h2 className="font-serif text-2xl font-bold text-charcoal">
            Ready to Order Your Favourite Flavour?
          </h2>
          <p className="mt-1 text-sm text-charcoal-muted">
            Build your pickup order online and send it directly via WhatsApp.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="cafe-btn-primary"
          >
            <span>Explore Menu</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pickup')}
            className="cafe-btn-secondary"
          >
            <span>Pickup Information</span>
          </button>
        </div>
      </div>
    </div>
  );
}
