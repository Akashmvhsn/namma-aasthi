import emblem from '../assets/gandaberunda.webp';

/** The yellow–red Kannada flag (ಅರಿಶಿನ–ಕುಂಕುಮ) with the Gandaberunda (ಗಂಡಭೇರುಂಡ) in the centre, or without it (`plain`). */
export default function KarnatakaFlag({ width = 34, waving = false, plain = false, className = '' }) {
  const height = Math.round((width * 2) / 3);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 30 20"
      className={`kn-flag ${waving ? 'kn-flag--wave' : ''} ${className}`}
      role="img"
      aria-label={plain ? 'Karnataka flag · ಕನ್ನಡ ಧ್ವಜ' : 'Karnataka flag with the Gandaberunda · ಕನ್ನಡ ಧ್ವಜ'}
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
      {!plain && <image href={emblem} x="5" y="1" width="20" height="18" preserveAspectRatio="xMidYMid meet" />}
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
