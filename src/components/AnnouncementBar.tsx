import { Clock, Store } from 'lucide-react';
import { BRAND } from '@/config/brand';

interface AnnouncementBarProps {
  onViewPickupInfo?: () => void;
}

/**
 * Highly visible pickup-only policy banner displayed directly below the navigation.
 */
export function AnnouncementBar({ onViewPickupInfo }: AnnouncementBarProps) {
  return (
    <div
      role="region"
      aria-label="Pickup policy announcement"
      className="border-b border-burgundy-dark/20 bg-burgundy text-canvas"
    >
      <div className="cafe-container flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 py-2.5 text-center text-xs font-medium sm:text-sm">
        <span className="inline-flex items-center gap-1.5 font-semibold tracking-wide">
          <Store className="h-4 w-4 shrink-0 text-gold-light" aria-hidden="true" />
          {BRAND.pickupPolicy.headline}
        </span>
        <span className="hidden text-gold-light/70 sm:inline" aria-hidden="true">
          •
        </span>
        <span className="inline-flex items-center gap-1.5 text-cream">
          <Clock className="h-3.5 w-3.5 shrink-0 text-gold-light" aria-hidden="true" />
          Hours: {BRAND.pickupPolicy.hours}
        </span>
        {onViewPickupInfo && (
          <button
            type="button"
            onClick={onViewPickupInfo}
            className="ml-1 rounded-full border border-gold-light/50 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-gold-light transition-colors hover:bg-white/20"
          >
            Pickup Details
          </button>
        )}
      </div>
    </div>
  );
}
