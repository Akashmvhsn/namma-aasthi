import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';
import { FEATURE_KEYS } from '../data/features.js';
import { useAuth } from './AuthContext.jsx';

/*
 * Which parts of the site the admin has left on (Admin → Features). The last known answer is kept in this
 * browser so a switched-off feature doesn't flash on while the page loads; it is checked again on every
 * visit and whenever the tab comes back into view.
 */
const KEY = 'na_features';
const ALL_ON = Object.fromEntries(FEATURE_KEYS.map((k) => [k, true]));

const readSaved = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
};

const FeaturesContext = createContext({ features: ALL_ON, on: () => true, apply() {} });

export function FeaturesProvider({ children }) {
  const [features, setFeatures] = useState(() => ({ ...ALL_ON, ...readSaved() }));

  /** use a fresh answer from the server (or the admin panel after a change) */
  const apply = useCallback((next) => {
    const merged = { ...ALL_ON, ...next };
    setFeatures(merged);
    try {
      localStorage.setItem(KEY, JSON.stringify(merged));
    } catch {
      /* private mode */
    }
  }, []);

  useEffect(() => {
    let alive = true;
    const refresh = () =>
      api.get('/meta/features').then((r) => alive && apply(r.data.features)).catch(() => {});
    refresh();
    const onVisible = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [apply]);

  const value = useMemo(() => ({ features, on: (k) => features[k] !== false, apply }), [features, apply]);
  return <FeaturesContext.Provider value={value}>{children}</FeaturesContext.Provider>;
}

/** const { on } = useFeatures(); on('chat') */
export const useFeatures = () => useContext(FeaturesContext);

/** "Post property" buttons: shown while posting is on, and always to admins (they can post when users can't). */
export function useCanPost() {
  const { on } = useFeatures();
  const { user } = useAuth();
  return on('posting') || user?.role === 'admin';
}
