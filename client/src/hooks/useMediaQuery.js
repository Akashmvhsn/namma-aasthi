import { useCallback, useSyncExternalStore } from 'react';

/** Phones and small tablets: the width at which the bottom menu appears (see .mobile-nav in index.css) */
export const PHONE = '(max-width: 768px)';

/** true while the screen matches the CSS media query, e.g. useMediaQuery(PHONE) */
export function useMediaQuery(query) {
  const subscribe = useCallback((onChange) => {
    const m = window.matchMedia(query);
    m.addEventListener('change', onChange);
    return () => m.removeEventListener('change', onChange);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}
