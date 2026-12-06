import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';

export interface FirebaseClientConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;
let resolvedConfig: FirebaseClientConfig | null = null;
let initPromise: Promise<boolean> | null = null;

function readEnvFirebaseConfig(): FirebaseClientConfig | null {
  const apiKey = (import.meta.env?.VITE_FIREBASE_API_KEY || '').trim();
  const authDomain = (import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || '').trim();
  const projectId = (import.meta.env?.VITE_FIREBASE_PROJECT_ID || '').trim();
  const appId = (import.meta.env?.VITE_FIREBASE_APP_ID || '').trim();

  if (!apiKey || !authDomain || !projectId || !appId) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: (import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || '').trim() || undefined,
    messagingSenderId:
      (import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim() || undefined,
    appId,
  };
}

/**
 * Supports Google AI Studio Build Mode's optional `firebase-applet-config.json`
 * as well as standard `VITE_FIREBASE_*` environment variables.
 */
async function loadFirebaseConfig(): Promise<FirebaseClientConfig | null> {
  const envConfig = readEnvFirebaseConfig();
  if (envConfig) return envConfig;

  try {
    const response = await fetch('/firebase-applet-config.json', {
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const json = (await response.json()) as Partial<FirebaseClientConfig>;
    if (json.apiKey && json.authDomain && json.projectId && json.appId) {
      return {
        apiKey: json.apiKey,
        authDomain: json.authDomain,
        projectId: json.projectId,
        storageBucket: json.storageBucket,
        messagingSenderId: json.messagingSenderId,
        appId: json.appId,
      };
    }
  } catch {
    // No applet config present — normal in unconfigured local environments
  }

  return null;
}

export async function initializeFirebaseClient(): Promise<boolean> {
  if (firebaseApp && firebaseAuth) return true;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const config = await loadFirebaseConfig();
    if (!config) {
      resolvedConfig = null;
      return false;
    }

    resolvedConfig = config;
    firebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(config);
    firebaseAuth = getAuth(firebaseApp);
    return true;
  })();

  return initPromise;
}

export function isFirebaseReady(): boolean {
  return Boolean(firebaseApp && firebaseAuth);
}

export function getFirebaseProjectId(): string | null {
  return resolvedConfig?.projectId ?? null;
}

export function getFirebaseAuth(): Auth | null {
  return firebaseAuth;
}

export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });
