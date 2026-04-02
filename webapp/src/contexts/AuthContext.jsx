import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [devMode, setDevMode] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      // Dev mode: bypass auth if Firebase not configured
      setDevMode(true);
      const stored = localStorage.getItem('jf_dev_user');
      if (stored) setUser(JSON.parse(stored));
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  // ── Google Sign-In ──────────────────────────────────────────
  const signInWithGoogle = async () => {
    if (devMode) {
      const mockUser = {
        uid: 'dev-user-001',
        email: 'dev@jobfillpro.com',
        displayName: 'Dev User',
        photoURL: null,
      };
      localStorage.setItem('jf_dev_user', JSON.stringify(mockUser));
      setUser(mockUser);
      return mockUser;
    }
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  };

  // ── Email Sign-In ───────────────────────────────────────────
  const signInWithEmail = async (email, password) => {
    if (devMode) return signInWithGoogle(); // fallback in dev
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result.user;
  };

  // ── Email Sign-Up ───────────────────────────────────────────
  const signUpWithEmail = async (email, password, displayName) => {
    if (devMode) return signInWithGoogle();
    const result = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) {
      await updateProfile(result.user, { displayName });
    }
    return result.user;
  };

  // ── Sign Out ────────────────────────────────────────────────
  const signOut = async () => {
    if (devMode) {
      localStorage.removeItem('jf_dev_user');
      setUser(null);
      return;
    }
    await firebaseSignOut(auth);
  };

  return (
    <AuthContext.Provider value={{
      user, loading, devMode,
      signInWithGoogle, signInWithEmail, signUpWithEmail, signOut,
      isAuthenticated: Boolean(user),
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
