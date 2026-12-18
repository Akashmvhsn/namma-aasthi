import { useEffect, useState } from 'react';
import { QUOTES } from '../data/quotes.js';
import { useLang } from '../context/LangContext.jsx';
import { useFeatures } from '../context/FeaturesContext.jsx';

/** Rotating Kannada inspirational quote (its English translation in English mode). */
export default function QuoteBanner({ variant = 'strip', interval = 7000, start }) {
  const { isEn } = useLang();
  const { on } = useFeatures();
  const [i, setI] = useState(() => (start ?? Math.floor(Math.random() * QUOTES.length)) % QUOTES.length);

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % QUOTES.length), interval);
    return () => clearInterval(t);
  }, [interval]);

  if (!on('quotes')) return null;
  const q = QUOTES[i];
  return (
    // translate="no": keep the Kannada as-is even if the browser offers to translate the page.
    // The whole quote (text + author) is keyed so both always change together.
    <figure className={`quote quote--${variant}`} aria-live="polite" lang={isEn ? 'en' : 'kn'} translate="no">
      <span className="quote-mark" aria-hidden="true">“</span>
      <div key={`${i}-${isEn}`} className="quote-body">
        <blockquote className="quote-kn kn kn-keep">{isEn ? q.en : q.kn}</blockquote>
        <p className="quote-by kn kn-keep">— {isEn ? q.byEn : q.by}</p>
      </div>
    </figure>
  );
}
