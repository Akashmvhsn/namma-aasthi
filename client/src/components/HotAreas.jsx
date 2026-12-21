import { Fragment, useId, useLayoutEffect, useRef, useState } from 'react';
import { FaChevronDown } from 'react-icons/fa';
import { useLang } from '../context/LangContext.jsx';
import { useFeatures } from '../context/FeaturesContext.jsx';
import { useLocations } from '../hooks/useLocations.js';

/**
 * Buttons for a list of hot areas, the first `limit` of them and "+N more" for the rest.
 * Pincodes are shown while people can search by them, or always with `pincodes`.
 */
export function AreaButtons({ areas, selected = [], onPick, limit = 12, pincodes }) {
  const { bi } = useLang();
  const { on } = useFeatures();
  const [showAll, setShowAll] = useState(false);
  const withPincode = pincodes ?? on('pincodeSearch');
  const isOn = (a) => selected.includes(a.id);
  // a selected area is never left hidden behind "more"
  const shown = showAll ? areas : areas.filter((a, i) => i < limit || isOn(a));
  const more = areas.length - shown.length;

  return (
    <>
      {shown.map((a) => (
        <button type="button" key={a.id} className={`hot-area ${isOn(a) ? 'on' : ''}`} aria-pressed={isOn(a)} onClick={() => onPick(a)}>
          <strong>{a.name}</strong>
          {withPincode ? <span><b>{a.pincode}</b><span className="kn kn-sep">{a.kn}</span></span> : <span className="kn">{a.kn}</span>}
        </button>
      ))}
      {more > 0 && (
        <button type="button" className="hot-area hot-area-more" onClick={() => setShowAll(true)}>
          {bi(`+${more} more`, 'ಇನ್ನಷ್ಟು')}
        </button>
      )}
    </>
  );
}

/**
 * Hot cities as a grid of tiles. Tapping one opens its popular areas right below it; tapping it again
 * closes them. Nothing is open at first, unless an area is already selected.
 * selected: ids of the highlighted areas. onPick(area) gets { id, name, kn, district, taluk, pincode, lat, lng }.
 */
export default function HotAreas({ selected = [], onPick, limit = 12, pincodes }) {
  const { hotCities } = useLocations();
  const { on } = useFeatures();
  const uid = useId();
  const [tapped, setTapped] = useState(null); // null: nothing tapped yet; '': the visitor closed the open city
  const tileRef = useRef(null);
  const panelRef = useRef(null);

  // Opening a city closes the one above it, which moves the tapped tile: keep it, and its areas, on screen.
  useLayoutEffect(() => {
    const tile = tileRef.current;
    const panel = panelRef.current;
    if (!tapped || !tile || !panel) return;
    tile.scrollIntoView({ block: 'nearest' });
    if (tile.offsetHeight + panel.offsetHeight < window.innerHeight * 0.75) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      panel.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    }
  }, [tapped]);

  if (!hotCities.length || !on('hotAreas')) return null;

  const isOn = (a) => selected.includes(a.id);
  const openId = tapped ?? hotCities.find((c) => c.areas.some(isOn))?.id ?? '';

  return (
    <div className="hot-cities">
      {hotCities.map((c) => {
        const open = c.id === openId;
        const picked = c.areas.filter(isOn).length;
        return (
          <Fragment key={c.id}>
            <button
              type="button" ref={open ? tileRef : undefined}
              className={`hot-city ${open ? 'open' : ''} ${picked ? 'has-picked' : ''}`}
              aria-expanded={open} aria-controls={open ? `${uid}-areas` : undefined}
              onClick={() => setTapped(open ? '' : c.id)}
            >
              <span className="hot-city-name"><strong>{c.name}</strong><span className="kn">{c.kn}</span></span>
              {picked > 0 && <span className="count-badge" aria-label={`${picked} selected`}>{picked}</span>}
              <FaChevronDown className="hot-city-arrow" aria-hidden="true" />
            </button>
            {open && (
              <div className="hot-areas" id={`${uid}-areas`} ref={panelRef} role="group" aria-label={`Areas in ${c.name}`}>
                <AreaButtons areas={c.areas} selected={selected} onPick={onPick} limit={limit} pincodes={pincodes} />
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}
