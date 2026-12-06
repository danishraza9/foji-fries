import { Clock, Facebook, Instagram, Mail, Phone, ShieldCheck, Store, Youtube } from 'lucide-react';
import type { PageId } from '@/types';
import { BRAND } from '@/config/brand';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-cream-border bg-charcoal text-cream">
      <div className="cafe-container py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={BRAND.logoPath}
                alt={BRAND.logoAlt}
                className="h-12 w-12 rounded-full border border-gold/40 bg-white object-cover"
                width={48}
                height={48}
                loading="lazy"
              />
              <div>
                <h2 className="font-serif text-xl font-bold text-canvas">{BRAND.name}</h2>
                <p className="text-xs font-medium text-gold">{BRAND.tagline}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-cream/80">
              Freshly prepared Flavoured Fries, Cheese Fries, Pizza Fries, Loaded Potato, and
              chilled Drinks crafted for warm flavours and happy vibes.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl border border-gold/30 bg-white/5 px-3 py-2 text-xs font-semibold text-gold-light">
              <Store className="h-4 w-4 shrink-0 text-gold" />
              <span>{BRAND.pickupPolicy.headline}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-base font-semibold text-canvas">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/80">
              {(
                [
                  { id: 'home', label: 'Home' },
                  { id: 'menu', label: 'Official Menu' },
                  { id: 'gallery', label: 'Food Gallery' },
                  { id: 'about', label: 'About Us' },
                  { id: 'pickup', label: 'Pickup Information' },
                  { id: 'checkout', label: 'Cart & Checkout' },
                ] as Array<{ id: PageId; label: string }>
              ).map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="transition-colors hover:text-gold"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Pickup Hours & Policy */}
          <div>
            <h3 className="font-serif text-base font-semibold text-canvas">Pickup Hours</h3>
            <div className="mt-4 space-y-3 text-sm text-cream/80">
              <p className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>
                  <strong className="block text-canvas">{BRAND.pickupPolicy.hours}</strong>
                  <span className="text-xs text-cream/70">
                    Freshly cooked to order for counter pickup
                  </span>
                </span>
              </p>
              <p className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs leading-relaxed text-cream/80">
                <strong className="text-gold-light">Important:</strong> FOJI FRIES offers{' '}
                <strong className="text-canvas">Pickup Only</strong>. Home delivery is not
                available. Orders submitted via WhatsApp require confirmation from our team.
              </p>
            </div>
          </div>

          {/* Contact & Social */}
          <div>
            <h3 className="font-serif text-base font-semibold text-canvas">Contact & Social</h3>
            <ul className="mt-4 space-y-3 text-sm text-cream/85">
              <li>
                <a
                  href={BRAND.contact.phoneHref}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-gold"
                >
                  <Phone className="h-4 w-4 shrink-0 text-gold" />
                  <span>{BRAND.contact.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={BRAND.contact.emailHref}
                  className="inline-flex items-center gap-2.5 break-all transition-colors hover:text-gold"
                >
                  <Mail className="h-4 w-4 shrink-0 text-gold" />
                  <span>{BRAND.contact.email}</span>
                </a>
              </li>
            </ul>

            <div className="mt-5 flex items-center gap-2.5">
              <a
                href={BRAND.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="FOJI FRIES on Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-cream transition-colors hover:border-gold hover:bg-gold/20 hover:text-gold-light"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={BRAND.contact.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="FOJI FRIES on Facebook"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-cream transition-colors hover:border-gold hover:bg-gold/20 hover:text-gold-light"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href={BRAND.contact.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="FOJI FRIES on YouTube"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-cream transition-colors hover:border-gold hover:bg-gold/20 hover:text-gold-light"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-cream/65 sm:flex-row">
          <p>
            © {year} {BRAND.name}. {BRAND.tagline}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-cream/70 transition-colors hover:bg-white/10 hover:text-gold-light"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Admin Dashboard</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
