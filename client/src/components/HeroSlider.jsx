import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useLang } from '../context/LangContext.jsx';

// Photos: Pexels (free licence), cropped and saved in client/public/hero/.
export const heroImage = (name) => `${import.meta.env.BASE_URL}hero/${name}.webp`;
/** Width where the home banner switches to the desktop layout (keep in sync with index.css). */
export const DESKTOP_MIN = 861;

const SLIDES = [
  { img: 'apartment', en: 'Apartments', kn: 'ಅಪಾರ್ಟ್‌ಮೆಂಟ್', to: '/properties?category=apartment', alt: 'Apartment towers with a swimming pool in Bengaluru' },
  { img: 'flat', en: 'Flats', kn: 'ಫ್ಲಾಟ್', to: '/properties?category=apartment', alt: 'Bright living room of a flat' },
  { img: 'house', en: 'Independent houses', kn: 'ಸ್ವತಂತ್ರ ಮನೆ', to: '/properties?category=house', alt: 'Two-storey independent house with a balcony' },
  { img: 'plot', en: 'Sites & plots', kn: 'ನಿವೇಶನ', to: '/properties?category=plot', alt: 'Open plot of land at the edge of a town' },
  { img: 'farmhouse', en: 'Farm houses', kn: 'ತೋಟದ ಮನೆ', to: '/properties?category=agricultural', alt: 'Tiled-roof farm house among trees in Karnataka' },
  { img: 'farmland', en: 'Farm land', kn: 'ಕೃಷಿ ಭೂಮಿ', to: '/properties?category=agricultural', alt: 'Farm field with a tree and a small hut near Kollegal' },
];

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Sliding photos of the property types; each slide opens that category's listings. */
export default function HeroSlider({ interval = 5000 }) {
  const { isEn } = useLang();
  const n = SLIDES.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = useCallback((k) => setIndex(((k % n) + n) % n), [n]);

  // Auto-advance; the timer restarts after every change so a manual swipe gets a full interval.
  useEffect(() => {
    if (paused || prefersReducedMotion()) return undefined;
    const t = setTimeout(() => setIndex((x) => (x + 1) % n), interval);
    return () => clearTimeout(t);
  }, [index, paused, interval, n]);

  // Swipe left / right (touch or mouse drag). A swipe must not also open the slide's link.
  const startX = useRef(null);
  const swiped = useRef(false);
  const onPointerDown = (e) => {
    startX.current = e.clientX;
    swiped.current = false;
  };
  const onPointerUp = (e) => {
    if (startX.current == null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > 40) {
      swiped.current = true;
      go(index + (dx < 0 ? 1 : -1));
    }
  };
  const onClickCapture = (e) => {
    if (!swiped.current) return;
    e.preventDefault();
    e.stopPropagation();
    swiped.current = false;
  };

  return (
    <div
      className="hero-slider"
      role="region"
      aria-roledescription="carousel"
      aria-label="Property types"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { startX.current = null; }}
      onClickCapture={onClickCapture}
    >
      <div className="hero-slider-track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {SLIDES.map((s, k) => (
          <Link
            key={s.img}
            to={s.to}
            className="hero-slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} of ${n}: ${s.en}`}
            aria-hidden={k !== index}
            tabIndex={k === index ? 0 : -1}
            draggable={false}
          >
            <picture>
              {/* desktop shows the slider as a wide strip, so it gets a wider crop of the same photo */}
              <source media={`(min-width: ${DESKTOP_MIN}px)`} srcSet={heroImage(`${s.img}-wide`)} width="1600" height="540" />
              <img src={heroImage(s.img)} alt={s.alt} width="1200" height="720" loading={k < 2 ? 'eager' : 'lazy'} draggable={false} />
            </picture>
            <span className="hero-slide-cap">
              <strong>{s.en}</strong>
              {!isEn && <span className="kn">{s.kn}</span>}
              <FaArrowRight aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>

      <button type="button" className="hero-slider-arrow prev" onClick={() => go(index - 1)} aria-label="Previous photo">
        <FaChevronLeft />
      </button>
      <button type="button" className="hero-slider-arrow next" onClick={() => go(index + 1)} aria-label="Next photo">
        <FaChevronRight />
      </button>
      <div className="hero-slider-dots">
        {SLIDES.map((s, k) => (
          <button
            type="button"
            key={s.img}
            className={k === index ? 'on' : ''}
            aria-label={`Show ${s.en}`}
            aria-current={k === index ? 'true' : undefined}
            onClick={() => go(k)}
          />
        ))}
      </div>
    </div>
  );
}
