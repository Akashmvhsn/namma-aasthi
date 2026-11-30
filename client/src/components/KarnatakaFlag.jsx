/** The yellow–red Kannada flag (ಅರಿಶಿನ–ಕುಂಕುಮ). */
export default function KarnatakaFlag({ width = 34, waving = false, className = '' }) {
  const height = Math.round((width * 2) / 3);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 30 20"
      className={`kn-flag ${waving ? 'kn-flag--wave' : ''} ${className}`}
      role="img"
      aria-label="Kannada flag · ಕನ್ನಡ ಧ್ವಜ"
    >
      <defs>
        <linearGradient id="flag-shine" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="30" height="10" fill="var(--kn-yellow)" />
      <rect y="10" width="30" height="10" fill="var(--kn-red)" />
      <rect width="30" height="20" fill="url(#flag-shine)" />
    </svg>
  );
}

export function FlagStripe() {
  return (
    <div className="flag-stripe" aria-hidden="true">
      <span />
      <span />
    </div>
  );
}
