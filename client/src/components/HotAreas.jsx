import { useState } from 'react';
import { useLang } from '../context/LangContext.jsx';
import { useFeatures } from '../context/FeaturesContext.jsx';
import { useLocations } from '../hooks/useLocations.js';

/**
 * Hot cities as tabs, with the chosen city's popular areas (and their pincodes) below.
 * selected: ids of the highlighted areas. onPick(area) gets { id, name, kn, district, taluk, pincode, lat, lng }.
 */
export default function HotAreas({ selected = [], onPick, limit = 12 }) {
  const { bi } = useLang();
  const { hotCities } = useLocations();
  const [cityId, setCityId] = useState('');
  const [showAll, setShowAll] = useState(false);
  const { on } = useFeatures();
  if (!hotCities.length || !on('hotAreas')) return null;

  const city = hotCities.find((c) => c.id === cityId)
    || hotCities.find((c) => c.areas.some((a) => selected.includes(a.id)))
    || hotCities[0];
  // a selected area is never left hidden behind "more"
  const areas = showAll ? city.areas : city.areas.filter((a, i) => i < limit || selected.includes(a.id));
  const more = city.areas.length - areas.length;

  return (
    <div className="hot">
      <div className="hot-cities" role="tablist" aria-label="Hot cities">
        {hotCities.map((c) => (
          <button
            type="button" role="tab" key={c.id} aria-selected={c.id === city.id} className={`chip ${c.id === city.id ? 'on' : ''}`}
            onClick={() => { setCityId(c.id); setShowAll(false); }}
          >
            {c.name} <small className="kn">{c.kn}</small>
          </button>
        ))}
      </div>
      <div className="hot-areas">
        {areas.map((a) => (
          <button type="button" key={a.id} className={`hot-area ${selected.includes(a.id) ? 'on' : ''}`} aria-pressed={selected.includes(a.id)} onClick={() => onPick(a)}>
            <strong>{a.name}</strong>
            <span><b>{a.pincode}</b><span className="kn kn-sep">{a.kn}</span></span>
          </button>
        ))}
        {more > 0 && (
          <button type="button" className="hot-area hot-area-more" onClick={() => setShowAll(true)}>
            {bi(`+${more} more`, 'ಇನ್ನಷ್ಟು')}
          </button>
        )}
      </div>
    </div>
  );
}
