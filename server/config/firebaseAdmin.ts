import admin from 'firebase-admin';
import fs from 'node:fs';
import path from 'node:path';

let initialized = false;
let authInstance: admin.auth.Auth | null = null;

function readAppletProjectId(): string | undefined {
  try {
    const appletPath = path.resolve(process.cwd(), 'public', 'firebase-applet-config.json');
    if (fs.existsSync(appletPath)) {
      const parsed = JSON.parse(fs.readFileSync(appletPath, 'utf-8')) as {
        projectId?: string;
      };
      return parsed.projectId;
    }
  } catch {
    // Ignore optional applet config read failure
  }
  return undefined;
}

export function initFirebaseAdmin(): void {
  if (initialized) return;
  initialized = true;

  if (admin.apps.length > 0) {
    authInstance = admin.auth();
    return;
  }

  const serviceAccountRaw = (process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim();
  const credentialsFile = (process.env.GOOGLE_APPLICATION_CREDENTIALS || '').trim();
  const projectId =
    (process.env.FIREBASE_PROJECT_ID || '').trim() ||
    (process.env.VITE_FIREBASE_PROJECT_ID || '').trim() ||
    readAppletProjectId();

  try {
    if (serviceAccountRaw) {
      const serviceAccount = JSON.parse(serviceAccountRaw) as admin.ServiceAccount;
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.projectId || projectId,
      });
      authInstance = admin.auth();
      return;
    }

    if (credentialsFile && fs.existsSync(credentialsFile)) {
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        projectId,
      });
      authInstance = admin.auth();
      return;
    }

    // In Google Cloud / AI Studio runtime environments with ADC attached
    if (process.env.K_SERVICE || process.env.GOOGLE_CLOUD_PROJECT) {
      admin.initializeApp({
        credential: admin.credential.applicationDefault(),
        projectId: projectId || process.env.GOOGLE_CLOUD_PROJECT,
      });
      authInstance = admin.auth();
    }
  } catch (err) {
    console.warn(
      '[FOJI FRIES] Firebase Admin SDK not initialized (missing or invalid credentials):',
      err instanceof Error ? err.message : String(err)
    );
    authInstance = null;
  }
}

export function getAdminAuth(): admin.auth.Auth | null {
  initFirebaseAdmin();
  return authInstance;
}

export function isFirebaseAdminConfigured(): boolean {
  initFirebaseAdmin();
  return Boolean(authInstance);
}

export function getAuthorizedAdminEmail(): string {
  return (
    process.env.ADMIN_EMAIL ||
    process.env.VITE_ADMIN_EMAIL ||
    'admin@fojifries.example'
  )
    .trim()
    .toLowerCase();
}

export function isAdminEmailConfigured(): boolean {
  const email = getAuthorizedAdminEmail();
  return Boolean(email && email !== 'admin@fojifries.example');
}
