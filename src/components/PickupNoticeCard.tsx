import { useState } from 'react';
import { Clock, ExternalLink, MapPin, MessageCircle, Store } from 'lucide-react';
import { BRAND } from '@/config/brand';

interface PickupNoticeCardProps {
  compact?: boolean;
}

/**
 * Reusable Pickup Policy & Google Maps button component.
 * Uses the configured VITE_GOOGLE_MAPS_URL when supplied; never invents coordinates or an address.
 */
export function PickupNoticeCard({ compact = false }: PickupNoticeCardProps) {
  const [showMapsPendingNote, setShowMapsPendingNote] = useState(false);
  const hasMapsUrl = Boolean(BRAND.googleMapsUrl);

  return (
    <div
      className={`rounded-2xl border border-burgundy/25 bg-gradient-to-br from-canvas via-cream/70 to-burgundy-soft/50 ${
        compact ? 'p-4 sm:p-5' : 'p-6 sm:p-8'
      } shadow-soft`}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-burgundy px-3.5 py-1 text-xs font-bold tracking-wide text-canvas">
            <Store className="h-3.5 w-3.5 text-gold-light" />
            <span>{BRAND.pickupPolicy.headline}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-sm text-charcoal">
            <span className="inline-flex items-center gap-2 font-semibold">
              <Clock className="h-4 w-4 text-burgundy" />
              Operating Hours: {BRAND.pickupPolicy.hours}
            </span>
          </div>

          {!compact && (
            <p className="max-w-2xl text-sm leading-relaxed text-charcoal-muted">
              Every order is prepared fresh for counter pickup only. There is no home delivery.
              Use our official Google Maps listing for directions, or message us on WhatsApp if
              you need assistance finding our pickup point.
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {hasMapsUrl ? (
            <a
              href={BRAND.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cafe-btn-primary"
            >
              <MapPin className="h-4 w-4" />
              <span>Open in Google Maps</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-80" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => setShowMapsPendingNote((prev) => !prev)}
              className="cafe-btn-secondary"
            >
              <MapPin className="h-4 w-4 text-burgundy" />
              <span>Google Maps Directions</span>
            </button>
          )}
        </div>
      </div>

      {!hasMapsUrl && showMapsPendingNote && (
        <div className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-gold/50 bg-canvas p-4 text-xs text-charcoal-muted sm:flex-row sm:items-center">
          <p className="leading-relaxed">
            <strong className="text-charcoal">Google Maps Listing URL not configured yet:</strong>{' '}
            Add your official FOJI FRIES Google Maps URL to{' '}
            <code className="rounded bg-cream px-1.5 py-0.5 font-mono text-burgundy">
              VITE_GOOGLE_MAPS_URL
            </code>{' '}
            in <code className="rounded bg-cream px-1.5 py-0.5 font-mono">.env</code>. In the
            meantime, message us on WhatsApp for direct pickup directions.
          </p>
          <a
            href={`${BRAND.contact.whatsappBaseUrl}?text=${encodeURIComponent(
              'Assalam-o-Alaikum FOJI FRIES! Could you please share your pickup location on Google Maps?'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-burgundy px-3 py-2 text-xs font-semibold text-canvas hover:bg-burgundy-dark"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Ask on WhatsApp</span>
          </a>
        </div>
      )}
    </div>
  );
}
