/**
 * Official FOJI FRIES brand identity, contact links, pickup policy, and environment config.
 * Note: Never store private credentials or Firebase Admin secrets in this file.
 */
export const BRAND = {
  name: 'FOJI FRIES',
  tagline: 'Crispy Bites, Happy Vibes!',
  logoPath: '/assets/foji-fries-logo.jpg',
  logoAlt: 'FOJI FRIES Official Logo — Crispy Bites, Happy Vibes!',

  pickupPolicy: {
    headline: 'PICKUP ONLY — NO HOME DELIVERY',
    shortBadge: 'Pickup Only • No Delivery',
    hours: '5:00 PM – 2:00 AM',
    hoursLabel: 'Pickup Hours: 5:00 PM – 2:00 AM',
    confirmationDisclaimer:
      'Opening WhatsApp does not confirm your order. You must manually send the WhatsApp message, and FOJI FRIES must reply to confirm your order and pickup availability.',
  },

  contact: {
    phoneDisplay: '03181369233',
    phoneHref: 'tel:+923181369233',
    whatsappNumber: '923181369233',
    whatsappDisplay: '+92 318 1369233',
    whatsappBaseUrl: 'https://wa.me/923181369233',
    email: 'mujtabaalinajfi49@gmail.com',
    emailHref: 'mailto:mujtabaalinajfi49@gmail.com',
    instagramUrl:
      'https://www.instagram.com/foji_fries__?hvrq=bzd3cHFuY2Q2c2p4&utm_source=qr',
    facebookUrl:
      'https://www.facebook.com/share/1AGiU5WJ8V/?mibextid=wwXIfr',
    youtubeUrl:
      'https://www.youtube.com/channel/UCS0ZxqNPR0_d8ZXW59To-hQ',
  },

  /**
   * Configured via VITE_GOOGLE_MAPS_URL in `.env`.
   * Intentionally left empty when not provided so no coordinates or street address are invented.
   */
  googleMapsUrl: (import.meta.env?.VITE_GOOGLE_MAPS_URL || '').trim(),

  /**
   * Configurable authorized admin email placeholder (replace in `.env` as VITE_ADMIN_EMAIL).
   * Server-side enforcement ALSO checks `ADMIN_EMAIL` independently.
   */
  authorizedAdminEmail: (
    import.meta.env?.VITE_ADMIN_EMAIL || 'admin@fojifries.example'
  )
    .trim()
    .toLowerCase(),
} as const;

export const isPlaceholderAdminEmail = (email: string): boolean => {
  const normalized = email.trim().toLowerCase();
  return !normalized || normalized === 'admin@fojifries.example';
};
