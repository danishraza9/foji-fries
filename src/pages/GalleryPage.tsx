import { useEffect, useMemo, useState } from 'react';
import { Camera, Expand, Sparkles } from 'lucide-react';
import type { GalleryPhoto } from '@/types';
import { BRAND } from '@/config/brand';
import { GALLERY_PHOTOS } from '@/data/gallery';
import { fetchDetectedGalleryAssets } from '@/lib/api';
import { useMenu } from '@/context/MenuContext';
import { Lightbox } from '@/components/Lightbox';

const GALLERY_FILTERS: Array<'All' | GalleryPhoto['category']> = [
  'All',
  'Brand',
  'Fries',
  'Loaded',
  'Drinks',
];

export function GalleryPage() {
  const { items: menuItems } = useMenu();
  const [selectedCategory, setSelectedCategory] = useState<'All' | GalleryPhoto['category']>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [detectedAssets, setDetectedAssets] = useState<Record<string, string>>({});
  const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({});
  const [failedMap, setFailedMap] = useState<Record<string, boolean>>({});

  // Discover any genuine product photos placed in public/assets/gallery/ without causing 404s
  useEffect(() => {
    let mounted = true;
    fetchDetectedGalleryAssets()
      .then((res) => {
        if (!mounted || !Array.isArray(res.detected)) return;
        const map: Record<string, string> = {};
        res.detected.forEach((asset) => {
          map[asset.id] = asset.src;
        });
        setDetectedAssets(map);
      })
      .catch(() => {
        // Silent fallback when running without backend
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Merge detected genuine local files and Admin-configured product imageUrls
  const galleryPhotos = useMemo<GalleryPhoto[]>(() => {
    const menuPhotoById = new Map<string, string>();
    menuItems.forEach((m) => {
      if (m.imageUrl && m.imageUrl.trim()) {
        menuPhotoById.set(`gallery-${m.id}`, m.imageUrl.trim());
      }
    });

    return GALLERY_PHOTOS.map((photo) => {
      const resolvedSrc =
        menuPhotoById.get(photo.id) || detectedAssets[photo.id] || photo.src;
      if (resolvedSrc) {
        return { ...photo, src: resolvedSrc, isOfficialPhoto: true };
      }
      return photo;
    });
  }, [menuItems, detectedAssets]);

  const filteredPhotos = useMemo(() => {
    if (selectedCategory === 'All') return galleryPhotos;
    return galleryPhotos.filter((p) => p.category === selectedCategory);
  }, [galleryPhotos, selectedCategory]);

  const handleCategoryChange = (category: 'All' | GalleryPhoto['category']) => {
    setSelectedCategory(category);
    setLightboxIndex(null);
  };

  const handleImageLoad = (id: string) => {
    setLoadedMap((prev) => ({ ...prev, [id]: true }));
    setFailedMap((prev) => ({ ...prev, [id]: false }));
  };

  const handleImageError = (id: string) => {
    setLoadedMap((prev) => ({ ...prev, [id]: false }));
    setFailedMap((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="page-enter cafe-container py-10 sm:py-14">
      {/* Header */}
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-light/60 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-charcoal">
          <Camera className="h-3.5 w-3.5 text-burgundy" />
          Authentic Brand Showcase
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold text-charcoal sm:text-4xl lg:text-5xl">
          FOJI FRIES Food Gallery
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-charcoal-muted">
          Our gallery showcases only genuine {BRAND.name} brand visuals and real product
          photographs — never unrelated stock photos. Click any frame to open the full-screen
          lightbox viewer.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div
        className="mt-7 flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Filter gallery"
      >
        {GALLERY_FILTERS.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleCategoryChange(category)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                active
                  ? 'bg-burgundy text-canvas shadow-sm'
                  : 'border border-cream-border bg-canvas text-charcoal-muted hover:border-gold hover:text-charcoal'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Responsive Image Grid */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filteredPhotos.map((photo, index) => {
          const hasImageSrc = Boolean(photo.src && !failedMap[photo.id]);
          const isLoaded = Boolean(loadedMap[photo.id]);

          return (
            <article
              key={photo.id}
              className="cafe-card group overflow-hidden hover:border-gold hover:shadow-card-hover"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-cream via-canvas to-gold-light/40 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy"
                aria-label={`View ${photo.title} in lightbox`}
              >
                {hasImageSrc && photo.src && (
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    loading="lazy"
                    onLoad={() => handleImageLoad(photo.id)}
                    onError={() => handleImageError(photo.id)}
                    className={`h-full w-full transition-all duration-500 group-hover:scale-[1.04] ${
                      photo.id === 'official-emblem'
                        ? 'bg-white object-contain p-6'
                        : 'object-cover'
                    } ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
                  />
                )}

                {!isLoaded && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                    <img
                      src={BRAND.logoPath}
                      alt={BRAND.logoAlt}
                      className="h-16 w-16 rounded-full border border-gold/50 bg-white object-cover opacity-90 shadow-soft"
                      loading="lazy"
                    />
                    <span className="mt-3 inline-flex items-center gap-1 rounded-full border border-cream-border bg-canvas/90 px-3 py-1 text-[11px] font-semibold text-burgundy">
                      <Sparkles className="h-3 w-3" />
                      Genuine Photo Slot
                    </span>
                    {photo.expectedFilename && (
                      <p className="mt-2 max-w-[230px] text-[11px] leading-relaxed text-charcoal-muted">
                        Drop your photo at{' '}
                        <code className="rounded bg-canvas px-1 py-0.5 font-mono text-[10px] text-charcoal">
                          {photo.expectedFilename.replace('public/', '')}
                        </code>
                      </p>
                    )}
                  </div>
                )}

                {/* Hover Overlay */}
                <div className="pointer-events-none absolute inset-0 flex items-end justify-between bg-gradient-to-t from-charcoal/65 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <span className="rounded-full bg-canvas/95 px-2.5 py-1 text-xs font-semibold text-burgundy">
                    {photo.category}
                  </span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-canvas/95 text-charcoal shadow-sm">
                    <Expand className="h-4 w-4" />
                  </span>
                </div>
              </button>

              <div className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif text-lg font-bold text-charcoal">{photo.title}</h2>
                  <span className="rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-semibold text-charcoal-muted">
                    {photo.category}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal-muted">
                  {photo.caption}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      <Lightbox
        photos={filteredPhotos}
        activeIndex={lightboxIndex}
        loadedMap={loadedMap}
        onClose={() => setLightboxIndex(null)}
        onSelectIndex={(idx) => setLightboxIndex(idx)}
      />
    </div>
  );
}
