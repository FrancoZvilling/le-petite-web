import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { auth } from '../config/firebase';
import { AuthContext } from './authStore';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      try {
        // Verifica el Custom Claim firmado en el JWT de Firebase Auth (nunca en código cliente)
        const tokenResult = await firebaseUser.getIdTokenResult(true);
        const hasAdminClaim = tokenResult?.claims?.admin === true;
        setUser(firebaseUser);
        setIsAdmin(hasAdminClaim);
      } catch {
        setUser(null);
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const tokenResult = await cred.user.getIdTokenResult(true);

    if (tokenResult?.claims?.admin !== true) {
      await signOut(auth);
      const err = new Error('Esta cuenta no tiene permisos de administrador.');
      err.code = 'auth/not-admin';
      throw err;
    }

    setUser(cred.user);
    setIsAdmin(true);
    return cred.user;
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setIsAdmin(false);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAdmin,
      loading,
      login,
      logout,
    }),
    [user, isAdmin, loading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
