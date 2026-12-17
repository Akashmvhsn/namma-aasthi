import { createContext, useCallback, useContext, useMemo, useState } from 'react';

/*
 * Site language for the navbar's "ಕ → En" button.
 *   'kn' (default): the bilingual site, English with Kannada alongside.
 *   'en': English only. Kannada helper labels (.kn) are hidden by CSS, and Kannada-only
 *         text switches to English through tr() / bi() below.
 * The choice is remembered in this browser.
 */
const KEY = 'na_lang';

const readSaved = () => {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'kn';
  } catch {
    return 'kn';
  }
};

let current = readSaved();

const applyToPage = (lang) => {
  const html = document.documentElement;
  html.dataset.lang = lang;
  html.lang = lang === 'en' ? 'en' : 'kn';
};
applyToPage(current);

/** True while the visitor has switched the site to English only. */
export const isEnglish = () => current === 'en';

/** "English · ಕನ್ನಡ" normally; just "English" in English mode. */
export const bi = (en, kn) => (current === 'en' || !kn ? en : `${en} · ${kn}`);

/** Kannada text normally; its English version in English mode. */
export const tr = (en, kn) => (current === 'en' ? en : kn);

const LangContext = createContext({ lang: current, isEn: current === 'en', setLang() {}, toggle() {}, bi, tr });

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(current);

  const setLang = useCallback((next) => {
    current = next === 'en' ? 'en' : 'kn';
    applyToPage(current);
    try {
      localStorage.setItem(KEY, current);
    } catch {
      /* private mode: the choice just isn't remembered */
    }
    setLangState(current);
  }, []);

  const value = useMemo(
    () => ({ lang, isEn: lang === 'en', setLang, toggle: () => setLang(lang === 'en' ? 'kn' : 'en'), bi, tr }),
    [lang, setLang]
  );
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

/** Components that show bi()/tr() text call this so they re-render when the language changes. */
export const useLang = () => useContext(LangContext);
