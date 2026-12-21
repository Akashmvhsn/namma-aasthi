import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const STORE = 'na_scroll';
const SETTLED_MS = 800; // the page has stopped growing
const GIVE_UP_MS = 20000; // a slow connection, or the ads are gone
const USER_MOVES = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

/** How far down each visited page was. Kept over a refresh, not for a newly typed address. */
const positions = (() => {
  try {
    const typed = performance.getEntriesByType('navigation')[0]?.type === 'navigate';
    return new Map(typed ? [] : JSON.parse(sessionStorage.getItem(STORE) || '[]'));
  } catch {
    return new Map();
  }
})();

/** Returns to `target` as soon as the page is long enough: its ads load after the page opens. */
function restore(target, onEnd) {
  let settled;
  const stop = () => {
    clearTimeout(settled);
    clearTimeout(giveUp);
    observer.disconnect();
    USER_MOVES.forEach((e) => window.removeEventListener(e, stop));
    onEnd();
  };
  const place = () => {
    const longEnough = document.documentElement.scrollHeight - window.innerHeight >= target - 100;
    window.scrollTo(0, longEnough ? target : 0);
    clearTimeout(settled);
    if (longEnough) settled = setTimeout(stop, SETTLED_MS);
  };
  const observer = new ResizeObserver(place);
  const giveUp = setTimeout(stop, GIVE_UP_MS);
  USER_MOVES.forEach((e) => window.addEventListener(e, stop, { passive: true })); // the visitor scrolls: leave them to it
  place();
  observer.observe(document.body);
  return stop;
}

/**
 * Following a link, searching or changing a filter starts at the top of the page.
 * Back, Forward and refresh return to where the visitor was.
 */
export function usePageScroll() {
  const { key, pathname, search } = useLocation();
  const type = useNavigationType();
  const page = `${key} ${pathname}${search}`;
  const current = useRef(page);
  const restoring = useRef(false);

  useEffect(() => {
    const before = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual'; // the browser's own try runs before the ads are loaded
    const onScroll = () => { if (!restoring.current) positions.set(current.current, window.scrollY); };
    const onLeave = () => {
      try { sessionStorage.setItem(STORE, JSON.stringify([...positions].slice(-50))); } catch { /* private mode */ }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', onLeave);
    return () => {
      window.history.scrollRestoration = before;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', onLeave);
    };
  }, []);

  // A layout effect, so a page that scrolls to one of its own sections (/profile#email) does it after this
  useLayoutEffect(() => {
    current.current = page;
    const target = type === 'POP' ? positions.get(page) || 0 : 0;
    if (!target) {
      window.scrollTo(0, 0);
      return undefined;
    }
    restoring.current = true;
    return restore(target, () => { restoring.current = false; });
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps
}
