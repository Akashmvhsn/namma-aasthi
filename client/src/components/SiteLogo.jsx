import KarnatakaFlag from './KarnatakaFlag.jsx';
import KarnatakaMap from './KarnatakaMap.jsx';

/** One of the logos in data/features.js. `width` is the flag's width; the map, which is tall, is sized to look about as big. */
export function LogoMark({ logo, width = 40, waving = false }) {
  if (logo === 'map') return <KarnatakaMap height={Math.round(width * 1.1)} />;
  return <KarnatakaFlag width={width} waving={waving} plain={logo === 'flag'} />;
}

/** Logo and name, as in the navbar. */
export function Brand({ logo, waving }) {
  return (
    <>
      <LogoMark logo={logo} waving={waving} />
      <span className="brand-text">
        <span className="brand-kn kn kn-keep">ನಮ್ಮ ಆಸ್ತಿ</span>
        <span className="brand-en">Namma Aasthi</span>
      </span>
    </>
  );
}
