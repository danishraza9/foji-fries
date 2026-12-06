import type { NextFunction, Request, Response } from 'express';
import {
  getAdminAuth,
  getAuthorizedAdminEmail,
  isAdminEmailConfigured,
} from '../config/firebaseAdmin.js';

export interface AuthenticatedAdminRequest extends Request {
  adminUser?: {
    uid: string;
    email: string;
  };
}

/**
 * Middleware protecting all `/api/admin/*` routes.
 * 1. Verifies Firebase Admin SDK is configured.
 * 2. Verifies ADMIN_EMAIL is explicitly configured (not placeholder).
 * 3. Verifies Bearer Firebase ID token and ensures verified email matches ADMIN_EMAIL.
 */
export async function requireAuthorizedAdmin(
  req: AuthenticatedAdminRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const adminAuth = getAdminAuth();
  if (!adminAuth) {
    res.status(503).json({
      error:
        'Firebase Admin SDK is not configured on the server. Configure FIREBASE_SERVICE_ACCOUNT_JSON or Google Cloud credentials.',
    });
    return;
  }

  if (!isAdminEmailConfigured()) {
    res.status(503).json({
      error:
        'Authorized admin email is still set to the placeholder value. Configure ADMIN_EMAIL in your server environment.',
    });
    return;
  }

  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Missing Bearer token.' });
    return;
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    res.status(401).json({ error: 'Authentication required. Empty token.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(idToken, true);
    const tokenEmail = (decoded.email || '').trim().toLowerCase();
    const expectedAdminEmail = getAuthorizedAdminEmail();

    if (!decoded.email_verified || !tokenEmail || tokenEmail !== expectedAdminEmail) {
      res.status(403).json({
        error: 'Access denied. Your Google account is not authorized for FOJI FRIES Admin.',
      });
      return;
    }

    req.adminUser = {
      uid: decoded.uid,
      email: tokenEmail,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired Firebase authentication token.' });
  }
}
