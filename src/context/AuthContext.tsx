import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  getFirebaseAuth,
  googleAuthProvider,
  initializeFirebaseClient,
} from '@/lib/firebase';
import { BRAND, isPlaceholderAdminEmail } from '@/config/brand';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  firebaseReady: boolean;
  isAuthorizedAdmin: boolean;
  isPlaceholderAdminConfigured: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [firebaseReady, setFirebaseReady] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let mounted = true;

    (async () => {
      const ready = await initializeFirebaseClient();
      if (!mounted) return;
      setFirebaseReady(ready);

      const auth = getFirebaseAuth();
      if (!ready || !auth) {
        setLoading(false);
        return;
      }

      unsubscribe = onAuthStateChanged(
        auth,
        (currentUser) => {
          if (!mounted) return;
          setUser(currentUser);
          setLoading(false);
        },
        (err) => {
          if (!mounted) return;
          setAuthError(err.message);
          setLoading(false);
        }
      );
    })();

    return () => {
      mounted = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const isPlaceholderAdminConfigured = isPlaceholderAdminEmail(BRAND.authorizedAdminEmail);

  const isAuthorizedAdmin = Boolean(
    user &&
      user.email &&
      user.emailVerified &&
      !isPlaceholderAdminConfigured &&
      user.email.trim().toLowerCase() === BRAND.authorizedAdminEmail
  );

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthError(
        'Firebase Authentication is not configured yet. Follow the Firebase setup steps below.'
      );
      return;
    }

    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup was closed before completing Google sign-in.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Your browser blocked the Google Sign-In popup. Please allow popups for this site and try again.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          'This domain is not yet authorized in Firebase Authentication → Settings → Authorized domains.'
        );
      } else {
        setAuthError(
          err instanceof Error ? err.message : 'Unable to complete Google Sign-In.'
        );
      }
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    const auth = getFirebaseAuth();
    if (!auth) return;
    await signOut(auth);
  }, []);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (!user) return null;
    try {
      return await user.getIdToken(true);
    } catch {
      return null;
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        firebaseReady,
        isAuthorizedAdmin,
        isPlaceholderAdminConfigured,
        authError,
        signInWithGoogle,
        signOutUser,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
