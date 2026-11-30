import { useEffect, useState } from 'react';
import { QUOTES } from '../data/quotes.js';

/** Rotating Kannada inspirational quote — Kannada only. */
export default function QuoteBanner({ variant = 'strip', interval = 7000, start }) {
  const [i, setI] = useState(() => (start ?? Math.floor(Math.random() * QUOTES.length)) % QUOTES.length);

  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % QUOTES.length), interval);
    return () => clearInterval(t);
  }, [interval]);

  const q = QUOTES[i];
  return (
    // translate="no": keep the Kannada as-is even if the browser offers to translate the page.
    // The whole quote (text + author) is keyed so both always change together.
    <figure className={`quote quote--${variant}`} aria-live="polite" lang="kn" translate="no">
      <span className="quote-mark" aria-hidden="true">“</span>
      <div key={i} className="quote-body">
        <blockquote className="quote-kn kn">{q.kn}</blockquote>
        <p className="quote-by kn">— {q.by}</p>
      </div>
    </figure>
  );
}
