import React, { createContext, useContext, useEffect, useState } from 'react';

// IMPORTANT: routes/userRoutes.js (and the rest of the backend) has no
// login/auth endpoint at all - every API route is open. This context is a
// client-side-only gate so the admin panel has a proper login screen and
// isn't left wide open in a browser tab. It checks credentials against
// VITE_ADMIN_EMAIL / VITE_ADMIN_PASSWORD (see .env.example).
//
// This is NOT real security - anyone with the API base URL can call the
// backend directly. See README.md, "Adding real authentication", for how
// to replace this once the backend grows a proper auth endpoint.

const AuthContext = createContext(null);
const STORAGE_KEY = 'boutique_admin_session';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else localStorage.removeItem(STORAGE_KEY);
  }, [session]);

  const login = (email, password) => {
    const expectedEmail = import.meta.env.VITE_ADMIN_EMAIL || 'admin@gmail.com';
    const expectedPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'changeme123';

    if (email.trim().toLowerCase() === expectedEmail.toLowerCase() && password === expectedPassword) {
      setSession({ email, loggedInAt: new Date().toISOString() });
      return { ok: true };
    }
    return { ok: false, message: 'Incorrect email or password.' };
  };

  const logout = () => setSession(null);

  return (
    <AuthContext.Provider value={{ session, isAuthenticated: !!session, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
