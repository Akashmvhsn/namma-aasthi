import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api, { storage, TOKEN_KEY } from '../api/client.js';

const notifyIfBlocked = (message) => {
  if (message && /blocked/i.test(message)) toast.error(message, { id: 'blocked', duration: 6000 });
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => storage.get(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(storage.get(TOKEN_KEY)));

  const logout = useCallback(() => {
    storage.remove(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Restore session once on load
  useEffect(() => {
    const saved = storage.get(TOKEN_KEY);
    if (!saved) return;
    api
      .get('/auth/me')
      .then((r) => setUser(r.data.user))
      .catch((err) => {
        if (err.response?.status === 401) {
          notifyIfBlocked(err.response.data?.message);
          logout();
        }
      })
      .finally(() => setLoading(false));
  }, [logout]);

  useEffect(() => {
    const onExpired = (e) => {
      notifyIfBlocked(e.detail);
      logout();
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [logout]);

  const applyAuth = useCallback(({ token: t, user: u }) => {
    storage.set(TOKEN_KEY, t);
    setToken(t);
    setUser(u);
    return u;
  }, []);

  // `identifier` = 10-digit mobile number OR email; same password for both
  const login = useCallback(async (identifier, password) => applyAuth((await api.post('/auth/login', { identifier, password })).data), [applyAuth]);
  const register = useCallback(async (payload) => applyAuth((await api.post('/auth/register', payload)).data), [applyAuth]);
  // Forgot password: the code from the email (or from the admin's call) + a new password logs the user in
  const resetPassword = useCallback(async (payload) => applyAuth((await api.post('/auth/reset-password', payload)).data), [applyAuth]);
  // Separate admin login: the server refuses it unless the account's role is "admin"
  const adminLogin = useCallback(async (identifier, password) => applyAuth((await api.post('/admin/login', { identifier, password })).data), [applyAuth]);

  const updateProfile = useCallback(async (payload) => {
    const { data } = await api.put('/auth/me', payload);
    setUser(data.user);
    return data.user;
  }, []);

  // Admin panel: the super admin may have changed what this admin can do since the page was opened
  const refreshUser = useCallback(() => api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => {}), []);

  const toggleFavorite = useCallback(async (propertyId) => {
    const { data } = await api.post(`/users/favorites/${propertyId}`);
    setUser((u) => (u ? { ...u, favorites: data.favorites } : u));
    return data.isFavorite;
  }, []);

  const isFavorite = useCallback(
    (propertyId) => Boolean(user?.favorites?.some((f) => String(f) === String(propertyId))),
    [user]
  );

  const isAdmin = user?.role === 'admin';
  const isSuperAdmin = Boolean(isAdmin && user.superAdmin);
  // What this admin may do (data/adminAccess.js). The server decides; this only hides what it would refuse.
  const can = useCallback(
    (permission) => Boolean(isAdmin && (isSuperAdmin || !user.permissions || user.permissions.includes(permission))),
    [user, isAdmin, isSuperAdmin]
  );
  const value = useMemo(
    () => ({ user, token, loading, isAdmin, isSuperAdmin, can, login, register, resetPassword, adminLogin, logout, updateProfile, refreshUser, toggleFavorite, isFavorite }),
    [user, token, loading, isAdmin, isSuperAdmin, can, login, register, resetPassword, adminLogin, logout, updateProfile, refreshUser, toggleFavorite, isFavorite]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
