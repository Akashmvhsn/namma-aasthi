import { useId } from 'react';

// Karnataka's outline, simplified for use at logo size. Source: Natural Earth (public domain).
const OUTLINE = 'M45.2 0L47.3 2.6L49.3 2.5L49.6 5.1L49 5.5L50 7.6L48.3 9.2L48.6 10.3L46.9 12.1L49.6 13.4L50.8 13.1L46.4 18.1L47.7 21L46.9 25.2L47.4 26.6L44.7 29.4L48.9 31.4L48 32.2L47.4 36.7L43.4 36.5L41.6 37.8L42.3 40.9L41.2 41.2L41.2 43.1L40.6 43.2L41.5 45.5L42.6 46.1L42.9 48.6L41.6 50.6L37.8 49.3L37.1 50.8L38.6 51.8L37.4 56.3L38.6 58.2L40.1 58.4L39.1 59.7L39.8 61.5L42.1 61.9L43 60.2L44.7 60.4L46.3 61.8L46.4 60.4L47.7 61.1L47.7 62.5L45.7 63.5L46.6 66.9L45.2 65.1L42.7 65.2L41 64.3L40.6 62.8L39.3 62.9L41.2 66.5L40.7 68.9L42.9 68.7L42.5 67.3L43.1 66.6L46.5 67.5L47.4 69.6L48.1 69.6L49.6 68.5L50.6 68.8L52.2 67.2L52.2 66.2L53.5 66.5L54.3 65.8L54.1 67.7L55.7 66.9L56.5 67.7L56.2 70.2L60.4 71.2L60.6 75.2L63 75.5L63.3 76.1L61 80.8L61.8 81.9L60.1 81.2L59.8 81.9L58.7 82L58.5 83.4L53 81.8L51.8 84.1L49.7 84.7L49.1 86.3L49.6 88.6L47.7 90.9L47.9 91.5L51.5 92L51.9 93L50.6 94.9L48 95.6L46.9 97.6L44.8 97.2L42.5 98.2L41.3 97.1L39.9 97.3L38.6 100L35 99.9L34.1 98.6L32.8 99.4L32.4 98.2L28.2 96.4L28 95.1L24.6 95.1L23.6 93.5L21.7 93L18.3 90.2L17.6 88.6L18 87.6L16.4 86.7L16.7 85.7L14.4 85.3L12 83.2L10.8 83.3L10.4 82.3L12 81.7L10.3 81.9L8.5 74.3L8.1 70.6L9.1 70.3L8.4 69.5L8 70.2L5.7 64.8L4.8 61.7L5.9 61.6L4.6 60.9L3.7 57.9L4.8 58.3L3.8 56.9L3 57.5L3.5 56.3L2.6 56.3L2.3 54.7L0 53.4L2 52.6L1.7 52.1L0.3 52.9L0 52.3L2.1 51.3L2.8 47.9L2.1 47L3 46.4L2.1 41.6L0 40.8L1.5 39.4L1.9 40L3.4 39.5L4.8 35.7L4.1 35L5.3 34.4L5.4 32.6L3.3 31.9L3 30.5L3.8 30.1L1.9 28.9L2.2 28L3.7 28.1L4.9 26.5L6.1 26.9L6.5 27.9L8.1 27.1L8.4 25.6L10.8 24.9L10.7 23.4L12.3 22L15.2 23.3L16.5 22L19.5 21.9L20.6 21.1L21.7 21.7L21.6 17.8L20.6 15.7L21.6 14.4L23.7 15.9L25.1 15.3L26.1 16.6L28.6 15.8L32 16.1L31.4 12.5L34.4 10L36.5 11L37.6 9.3L37.4 8.2L39.2 8.2L39.7 4.4L42.3 3.9Z';
const HALF = '55.8%'; // this far down, the yellow and the red part cover the same area

/** The map of Karnataka in the flag's colours: upper half yellow, lower half red. */
export default function KarnatakaMap({ height = 44, className = '' }) {
  const id = `kn-map-${useId().replace(/:/g, '')}`;
  return (
    <svg
      width={Math.round((height * 66) / 103)} height={height} viewBox="-1.5 -1.5 66 103"
      className={`kn-map ${className}`} role="img" aria-label="Map of Karnataka in yellow and red · ಕರ್ನಾಟಕ ನಕ್ಷೆ"
    >
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="100">
          <stop offset={HALF} style={{ stopColor: 'var(--kn-yellow)' }} />
          <stop offset={HALF} style={{ stopColor: 'var(--kn-red)' }} />
        </linearGradient>
      </defs>
      <path d={OUTLINE} fill={`url(#${id})`} stroke="#8a1a10" strokeOpacity="0.5" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}
