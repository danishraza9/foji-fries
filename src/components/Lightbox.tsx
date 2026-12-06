import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryPhoto } from '@/types';
import { BRAND } from '@/config/brand';

interface LightboxProps {
  photos: GalleryPhoto[];
  activeIndex: number | null;
  loadedMap: Record<string, boolean>;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export function Lightbox({
  photos,
  activeIndex,
  loadedMap,
  onClose,
  onSelectIndex,
}: LightboxProps) {
  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') {
        onSelectIndex((activeIndex + 1) % photos.length);
      }
      if (e.key === 'ArrowLeft') {
        onSelectIndex((activeIndex - 1 + photos.length) % photos.length);
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, photos.length, onClose, onSelectIndex]);

  if (activeIndex === null || !photos[activeIndex]) return null;

  const current = photos[activeIndex];
  const hasRealImage = Boolean(current.src && loadedMap[current.id]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/90 p-4 backdrop-blur-sm sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`Gallery preview: ${current.title}`}
      onClick={onClose}
    >
      <div
        className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-canvas shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-cream-border px-5 py-3.5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-burgundy">
              {current.category} • {activeIndex + 1} / {photos.length}
            </span>
            <h3 className="font-serif text-lg font-bold text-charcoal">{current.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cream-border text-charcoal hover:bg-cream"
            aria-label="Close lightbox"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Media container */}
        <div className="relative flex aspect-[16/10] w-full items-center justify-center bg-cream">
          {hasRealImage && current.src ? (
            <img
              src={current.src}
              alt={current.alt}
              className="h-full w-full object-contain bg-cream"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <img
                src={BRAND.logoPath}
                alt={BRAND.logoAlt}
                className="h-24 w-24 rounded-full border border-gold/50 bg-white object-cover shadow-soft"
              />
              <p className="mt-4 font-serif text-xl font-bold text-charcoal">{current.title}</p>
              <p className="mt-1.5 max-w-md text-sm text-charcoal-muted">
                Genuine FOJI FRIES product photo slot. Place your official photo at{' '}
                <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-xs text-burgundy">
                  {current.expectedFilename}
                </code>{' '}
                to display it here automatically.
              </p>
            </div>
          )}

          {/* Previous / Next Controls */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex - 1 + photos.length) % photos.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream-border bg-canvas/90 text-charcoal shadow-md transition-colors hover:bg-burgundy hover:text-canvas sm:left-4 sm:h-11 sm:w-11"
                aria-label="Previous gallery item"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex + 1) % photos.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full border border-cream-border bg-canvas/90 text-charcoal shadow-md transition-colors hover:bg-burgundy hover:text-canvas sm:right-4 sm:h-11 sm:w-11"
                aria-label="Next gallery item"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* Caption */}
        <div className="border-t border-cream-border bg-canvas px-5 py-4 text-sm text-charcoal-muted">
          {current.caption}
        </div>
      </div>
    </div>
  );
}
