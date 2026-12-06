import {
  Clock,
  ExternalLink,
  Facebook,
  Instagram,
  Mail,
  MessageCircle,
  Phone,
  Store,
  Youtube,
} from 'lucide-react';
import { BRAND } from '@/config/brand';
import { PickupNoticeCard } from '@/components/PickupNoticeCard';

export function ContactPage() {
  const contactCards = [
    {
      label: 'Call Us',
      value: BRAND.contact.phoneDisplay,
      description: 'Speak directly with FOJI FRIES during operating hours.',
      href: BRAND.contact.phoneHref,
      actionLabel: 'Call 03181369233',
      icon: Phone,
      external: false,
    },
    {
      label: 'WhatsApp Pickup Orders',
      value: BRAND.contact.whatsappDisplay,
      description: 'Message us on WhatsApp for pickup orders and availability.',
      href: BRAND.contact.whatsappBaseUrl,
      actionLabel: 'Chat on WhatsApp',
      icon: MessageCircle,
      external: true,
    },
    {
      label: 'Email Us',
      value: BRAND.contact.email,
      description: 'Send inquiries or feedback directly to our inbox.',
      href: BRAND.contact.emailHref,
      actionLabel: 'Send Email',
      icon: Mail,
      external: false,
    },
  ];

  const socialChannels = [
    {
      name: 'Instagram',
      handle: '@foji_fries__',
      href: BRAND.contact.instagramUrl,
      icon: Instagram,
      description: 'Follow our latest updates and crispy bites.',
    },
    {
      name: 'Facebook',
      handle: 'FOJI FRIES Official Page',
      href: BRAND.contact.facebookUrl,
      icon: Facebook,
      description: 'Connect with our community on Facebook.',
    },
    {
      name: 'YouTube',
      handle: 'FOJI FRIES Channel',
      href: BRAND.contact.youtubeUrl,
      icon: Youtube,
      description: 'Watch FOJI FRIES videos on YouTube.',
    },
  ];

  return (
    <div className="page-enter cafe-container py-10 sm:py-14">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-burgundy-soft px-3.5 py-1 text-xs font-bold tracking-wide text-burgundy">
          <Clock className="h-3.5 w-3.5" />
          Open {BRAND.pickupPolicy.hours}
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold text-charcoal sm:text-4xl lg:text-5xl">
          Contact FOJI FRIES
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-charcoal-muted">
          Have a question about flavours, pickup timing, or your order? Reach out to us directly
          through phone, WhatsApp, email, or our official social channels.
        </p>
      </div>

      {/* Direct Contact Cards */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        {contactCards.map((card) => {
          const Icon = card.icon;
          return (
            <a
              key={card.label}
              href={card.href}
              target={card.external ? '_blank' : undefined}
              rel={card.external ? 'noopener noreferrer' : undefined}
              className="cafe-card group flex flex-col justify-between p-6 hover:border-burgundy/40 hover:shadow-card-hover"
            >
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-burgundy/10 text-burgundy transition-colors group-hover:bg-burgundy group-hover:text-canvas">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-wider text-charcoal-muted">
                  {card.label}
                </p>
                <p className="mt-1 break-all font-serif text-lg font-bold text-charcoal">
                  {card.value}
                </p>
                <p className="mt-2 text-sm text-charcoal-muted">{card.description}</p>
              </div>

              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-burgundy">
                <span>{card.actionLabel}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </span>
            </a>
          );
        })}
      </div>

      {/* Social Media Links */}
      <section className="mt-12">
        <h2 className="font-serif text-2xl font-bold text-charcoal sm:text-3xl">
          Follow Us Online
        </h2>
        <p className="mt-1.5 text-sm text-charcoal-muted">
          Stay connected with {BRAND.name} across our official social media pages.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {socialChannels.map((channel) => {
            const Icon = channel.icon;
            return (
              <a
                key={channel.name}
                href={channel.href}
                target="_blank"
                rel="noopener noreferrer"
                className="cafe-card group flex items-center gap-4 p-5 hover:border-gold hover:shadow-card-hover"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cream text-burgundy transition-colors group-hover:bg-burgundy group-hover:text-canvas">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-serif text-base font-bold text-charcoal">
                      {channel.name}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-charcoal-subtle" />
                  </div>
                  <p className="truncate text-xs font-semibold text-burgundy">{channel.handle}</p>
                  <p className="mt-0.5 text-xs text-charcoal-muted">{channel.description}</p>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Pickup Reminder & Maps */}
      <section className="mt-10">
        <PickupNoticeCard />
        <p className="mt-4 flex items-center gap-2 text-xs text-charcoal-muted">
          <Store className="h-4 w-4 text-burgundy" />
          <span>
            Reminder: {BRAND.name} is strictly <strong>{BRAND.pickupPolicy.headline}</strong> (
            {BRAND.pickupPolicy.hours}).
          </span>
        </p>
      </section>
    </div>
  );
}
