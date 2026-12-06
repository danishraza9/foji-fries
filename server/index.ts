import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import {
  getAuthorizedAdminEmail,
  initFirebaseAdmin,
  isAdminEmailConfigured,
  isFirebaseAdminConfigured,
} from './config/firebaseAdmin.js';
import { createMenuRouter } from './routes/menu.js';
import { createOrdersRouter } from './routes/orders.js';
import { createGalleryRouter } from './routes/gallery.js';
import { sqlite } from './config/sqlite.js';

async function startServer() {
  initFirebaseAdmin();

  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production' || process.argv.includes('--prod');

  app.disable('x-powered-by');
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    next();
  });

  app.use(cors());
  app.use(express.json({ limit: '256kb' }));

  // Health & Firebase configuration readiness endpoint (never exposes secrets)
  app.get('/api/health', (_req: Request, res: Response) => {
    const firebaseConfigured = isFirebaseAdminConfigured();
    const adminConfigured = isAdminEmailConfigured();
    const email = getAuthorizedAdminEmail();
    const maskedHint = adminConfigured
      ? `${email.slice(0, 2)}***@${email.split('@')[1] || ''}`
      : 'Placeholder (not yet configured)';

    res.json({
      status: 'ok',
      brand: 'FOJI FRIES',
      pickupPolicy: 'PICKUP ONLY — NO HOME DELIVERY',
      firebaseConfigured,
      adminEmailConfigured: adminConfigured,
      adminEmailHint: maskedHint,
      storageMode: sqlite.open ? 'sqlite' : 'unconfigured',
    });
  });

  // API Routes
  app.use('/api', createMenuRouter());
  app.use('/api', createOrdersRouter());
  app.use('/api', createGalleryRouter());

  // 404 handler for unknown API routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!isProd) {
    // Development mode (also compatible with Google AI Studio Build Mode)
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production mode: serve built Vite assets from dist/
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir, { index: false }));

      // Return proper 404 for missing static asset files instead of HTML
      app.use(['/assets', '/icons'], (_req: Request, res: Response) => {
        res.status(404).json({ error: 'Asset not found.' });
      });

      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    } else {
      app.get('*', (_req: Request, res: Response) => {
        res
          .status(503)
          .send('Frontend build not found. Run "npm run build" before starting production server.');
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `[FOJI FRIES] Server running at http://localhost:${PORT} (${isProd ? 'production' : 'development'})`
    );
  });
}

startServer().catch((err) => {
  console.error('[FOJI FRIES] Failed to start server:', err);
  process.exit(1);
});
