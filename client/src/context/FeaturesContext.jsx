import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';
import { FEATURE_KEYS, LOGOS } from '../data/features.js';
import { useAuth } from './AuthContext.jsx';

/*
 * Which parts of the site the admin has left on, and the logo they chose (Admin → Features). The last known answer is kept in this
 * browser so a switched-off feature (or the wrong logo) doesn't flash up while the page loads; it is checked again on every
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

const LOGO_KEY = 'na_logo';
const knownLogo = (key) => (LOGOS.some((l) => l.key === key) ? key : LOGOS[0].key);
const readLogo = () => {
  try {
    return knownLogo(localStorage.getItem(LOGO_KEY));
  } catch {
    return LOGOS[0].key;
  }
};

const FeaturesContext = createContext({ features: ALL_ON, on: () => true, apply() {}, logo: LOGOS[0].key, applyLogo() {} });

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

  const [logo, setLogo] = useState(readLogo);
  const applyLogo = useCallback((key) => {
    setLogo(knownLogo(key));
    try {
      localStorage.setItem(LOGO_KEY, knownLogo(key));
    } catch {
      /* private mode */
    }
  }, []);

  useEffect(() => {
    let alive = true;
    const refresh = () =>
      api.get('/meta/features').then((r) => {
        if (!alive) return;
        apply(r.data.features);
        applyLogo(r.data.logo);
      }).catch(() => {});
    refresh();
    const onVisible = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [apply, applyLogo]);

  const value = useMemo(
    () => ({ features, on: (k) => features[k] !== false, apply, logo, applyLogo }),
    [features, apply, logo, applyLogo]
  );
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
