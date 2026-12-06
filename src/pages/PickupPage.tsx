import { AlertTriangle, ArrowRight, CheckCircle2, Clock, MessageCircle, ShoppingBag, Store } from 'lucide-react';
import type { PageId } from '@/types';
import { BRAND } from '@/config/brand';
import { PickupNoticeCard } from '@/components/PickupNoticeCard';

interface PickupPageProps {
  onNavigate: (page: PageId) => void;
}

export function PickupPage({ onNavigate }: PickupPageProps) {
  return (
    <div className="page-enter cafe-container py-10 sm:py-14">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-burgundy-soft px-3.5 py-1 text-xs font-bold tracking-wide text-burgundy">
          <Store className="h-3.5 w-3.5" />
          Counter Pickup Guide
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold text-charcoal sm:text-4xl lg:text-5xl">
          Pickup Information
        </h1>
        <p className="mt-3 text-base leading-relaxed text-charcoal-muted">
          Everything you need to know about ordering and collecting your fresh food from{' '}
          <strong className="text-charcoal">{BRAND.name}</strong>.
        </p>
      </div>

      {/* Prominent Pickup Policy & Google Maps Card */}
      <div className="mt-8">
        <PickupNoticeCard />
      </div>

      {/* Key Facts Grid */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="cafe-card p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-burgundy/10 text-burgundy">
              <Store className="h-5 w-5" />
            </div>
            <h2 className="font-serif text-xl font-bold text-charcoal">
              No Home Delivery
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">
            <strong className="text-burgundy">{BRAND.pickupPolicy.headline}.</strong> FOJI FRIES
            currently serves counter pickup orders only. Please plan to collect your order directly
            from our outlet so you can enjoy your fries hot and crispy.
          </p>
        </div>

        <div className="cafe-card p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/25 text-gold-dark">
              <Clock className="h-5 w-5" />
            </div>
            <h2 className="font-serif text-xl font-bold text-charcoal">
              Operating Hours
            </h2>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">
            Pickup hours are{' '}
            <strong className="text-charcoal">{BRAND.pickupPolicy.hours}</strong>. Please confirm
            availability with our team on WhatsApp before heading over if you are placing a large
            or late-night order.
          </p>
        </div>
      </div>

      {/* How Pickup Ordering Works */}
      <section className="mt-10 cafe-card p-6 sm:p-8">
        <h2 className="font-serif text-2xl font-bold text-charcoal">
          How WhatsApp Pickup Ordering Works
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-cream-border bg-cream/50 p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-burgundy text-sm font-bold text-canvas">
              1
            </div>
            <div className="mt-3 flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
              <ShoppingBag className="h-4 w-4 text-burgundy" />
              <span>Select Your Items</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-charcoal-muted">
              Browse the official menu, pick your flavours, drink types, and sizes, and add them to
              your cart.
            </p>
          </div>

          <div className="rounded-2xl border border-cream-border bg-cream/50 p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-burgundy text-sm font-bold text-canvas">
              2
            </div>
            <div className="mt-3 flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
              <MessageCircle className="h-4 w-4 text-burgundy" />
              <span>Send on WhatsApp</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-charcoal-muted">
              Review your total in PKR on the Checkout page, open WhatsApp, and manually send the
              pre-filled message to <strong className="text-charcoal">{BRAND.contact.whatsappDisplay}</strong>.
            </p>
          </div>

          <div className="rounded-2xl border border-cream-border bg-cream/50 p-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-burgundy text-sm font-bold text-canvas">
              3
            </div>
            <div className="mt-3 flex items-center gap-2 font-serif text-lg font-bold text-charcoal">
              <CheckCircle2 className="h-4 w-4 text-burgundy" />
              <span>Wait for Confirmation</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-charcoal-muted">
              Our team will reply on WhatsApp to confirm your order and pickup timing before you
              collect it.
            </p>
          </div>
        </div>

        {/* Non-Confirmation Important Notice */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-gold/60 bg-gold-light/30 p-4 text-sm text-charcoal">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" />
          <p className="leading-relaxed">
            <strong>Please Note:</strong> {BRAND.pickupPolicy.confirmationDisclaimer}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('menu')}
            className="cafe-btn-primary"
          >
            <span>Start Pickup Order</span>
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
      </section>
    </div>
  );
}
