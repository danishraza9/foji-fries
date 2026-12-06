import { Router, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';

export interface DetectedGalleryAsset {
  id: string;
  src: string;
  filename: string;
}

const GALLERY_SLOT_SLUGS: Array<{ id: string; slug: string }> = [
  { id: 'gallery-flavoured-fries', slug: 'flavoured-fries' },
  { id: 'gallery-cheese-fries', slug: 'cheese-fries' },
  { id: 'gallery-pizza-fries', slug: 'pizza-fries' },
  { id: 'gallery-loaded-potato', slug: 'loaded-potato' },
  { id: 'gallery-drinks', slug: 'drinks' },
];

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

/**
 * Inspects `public/assets/gallery/` on disk so the frontend ONLY requests
 * genuine product photo files that actually exist — preventing 404 console errors.
 */
export function createGalleryRouter(): Router {
  const router = Router();

  router.get('/gallery', (_req: Request, res: Response) => {
    const galleryDir = path.resolve(process.cwd(), 'public', 'assets', 'gallery');
    const detected: DetectedGalleryAsset[] = [];

    if (fs.existsSync(galleryDir)) {
      for (const slot of GALLERY_SLOT_SLUGS) {
        for (const ext of ALLOWED_EXTENSIONS) {
          const filename = `${slot.slug}${ext}`;
          const fullPath = path.join(galleryDir, filename);
          if (fs.existsSync(fullPath)) {
            detected.push({
              id: slot.id,
              src: `/assets/gallery/${filename}`,
              filename,
            });
            break;
          }
        }
      }
    }

    res.json({ detected });
  });

  return router;
}
