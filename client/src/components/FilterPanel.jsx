import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FaCrosshairs, FaMapMarkedAlt, FaMapMarkerAlt, FaTimes } from 'react-icons/fa';
import { useLocations } from '../hooks/useLocations.js';
import { geocode, getCurrentPosition } from '../utils/geo.js';
import { formatPrice } from '../utils/format.js';
import {
  AGE_BUCKETS, AREA_UNITS, BHK_TYPES, CATEGORIES, DIMENSIONS, FACING, LEVELS, LISTING_TYPES,
} from '../data/constants.js';
import LocationPicker from './LocationPicker.jsx';
import HotAreas, { AreaButtons } from './HotAreas.jsx';
import { useFeatures } from '../context/FeaturesContext.jsx';
import BudgetChips from './BudgetChips.jsx';
import { Modal } from './Common.jsx';
import { useLang } from '../context/LangContext.jsx';

export const EMPTY_FILTERS = {
  listingType: '', area: '', pincode: '', district: '', taluk: '', category: '', bhk: '', levels: '', minPrice: '', maxPrice: '', age: '',
  minArea: '', maxArea: '', areaUnit: 'sqft', dimension: '', facing: '', lat: '', lng: '', radius: '', place: '',
};
export const FILTER_KEYS = Object.keys(EMPTY_FILTERS);
const RADII = [2, 5, 10, 25, 50, 100];

const Section = ({ title, kn, children, extra }) => (
  <section className="fsec">
    <div className="fsec-head">
      <h4>{title} <small className="kn">{kn}</small></h4>
      {extra}
    </div>
    {children}
  </section>
);

export default function FilterPanel({ filters, onApply, onClose }) {
  const { on } = useFeatures();
  const { districts, getDistrict, hotAreas } = useLocations();
  const { bi } = useLang();
  const [draft, setDraft] = useState({ ...EMPTY_FILTERS, ...filters });
  const [mapOpen, setMapOpen] = useState(false);
  const [mapPoint, setMapPoint] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => setDraft({ ...EMPTY_FILTERS, ...filters }), [filters]);

  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));
  const has = (k, v) => (draft[k] ? draft[k].split(',').includes(v) : false);
  const toggle = (k, v) =>
    setDraft((d) => {
      const arr = d[k] ? d[k].split(',') : [];
      return { ...d, [k]: (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]).join(',') };
    });
  const single = (k, v) => set(k, draft[k] === v ? '' : v);

  // With pincode search on, a hot area, a pincode and a district are three ways to say where, so choosing one
  // clears the others. With it off, the district comes first and its hot areas narrow it down.
  const byPincode = on('pincodeSearch');
  const toggleArea = ({ id }) =>
    setDraft((d) => {
      const ids = d.area ? d.area.split(',') : [];
      const area = (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]).join(',');
      return { ...d, area, pincode: '', district: byPincode ? '' : d.district, taluk: '' };
    });
  const onPincode = (e) => {
    const pincode = e.target.value.replace(/\D/g, '').slice(0, 6);
    setDraft((d) => ({ ...d, pincode, ...(pincode ? { area: '', district: '', taluk: '' } : {}) }));
  };

  const district = getDistrict(draft.district);
  const districtAreas = byPincode || !district ? [] : hotAreas.filter((a) => a.district === district.name);
  const areaIds = draft.area ? draft.area.split(',') : [];
  const hasGeo = draft.lat !== '' && draft.lng !== '';

  const setCentre = (p, place) =>
    setDraft((d) => ({ ...d, lat: p.lat.toFixed(5), lng: p.lng.toFixed(5), radius: d.radius || '10', place }));

  const useMyLocation = async () => {
    setBusy(true);
    try {
      setCentre(await getCurrentPosition(), 'My location');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const useTalukCentre = async () => {
    if (!district) return;
    setBusy(true);
    try {
      if (draft.taluk) {
        const [r] = await geocode(`${draft.taluk}, ${district.name}, Karnataka`, 1);
        if (r) return setCentre(r, `${draft.taluk} taluk`);
      }
      setCentre(district, `${district.name} city`);
    } catch {
      setCentre(district, `${district.name} city`);
    } finally {
      setBusy(false);
    }
  };

  const openMap = () => {
    setMapPoint(hasGeo ? { lat: Number(draft.lat), lng: Number(draft.lng) } : null);
    setMapOpen(true);
  };

  const clearRadius = () => setDraft((d) => ({ ...d, lat: '', lng: '', radius: '', place: '' }));

  const apply = () => {
    if (draft.pincode && draft.pincode.length !== 6) {
      toast.error('A pincode has 6 digits, e.g. 560066');
      return;
    }
    const clean = Object.fromEntries(Object.entries(draft).filter(([, v]) => v !== '' && v != null));
    if (!clean.minArea && !clean.maxArea) delete clean.areaUnit;
    onApply(clean);
    onClose?.();
  };

  const reset = () => {
    setDraft(EMPTY_FILTERS);
    onApply({});
    onClose?.();
  };

  const mapFocus = district ? { lat: district.lat, lng: district.lng, zoom: 11 } : undefined;

  const hotSection = on('hotAreas') && (
    <Section
      title={districtAreas.length ? `Hot areas in ${district.name}` : 'Hot cities & areas'}
      kn="ಜನಪ್ರಿಯ ಪ್ರದೇಶಗಳು"
      extra={draft.area && <button type="button" className="link-btn" onClick={() => set('area', '')}>Clear</button>}
    >
      {districtAreas.length ? (
        <div className="hot-areas">
          <AreaButtons key={district.name} areas={districtAreas} selected={areaIds} onPick={toggleArea} limit={8} />
        </div>
      ) : (
        <HotAreas selected={areaIds} onPick={toggleArea} limit={6} />
      )}
    </Section>
  );

  const pincodeSection = (
    <Section title="Pincode" kn="ಪಿನ್ ಕೋಡ್">
      <input className="input" inputMode="numeric" placeholder="e.g. 560066" value={draft.pincode} onChange={onPincode} aria-label="Pincode" />
    </Section>
  );

  const districtSection = (
    <Section title="District" kn="ಜಿಲ್ಲೆ">
      <select className="input" value={draft.district} onChange={(e) => setDraft((d) => ({ ...d, district: e.target.value, taluk: '', area: '', pincode: '' }))}>
        <option value="">{bi('All 31 districts', 'ಎಲ್ಲಾ ಜಿಲ್ಲೆಗಳು')}</option>
        {districts.map((d) => (
          <option key={d.name} value={d.name}>{bi(d.name, d.kn)}</option>
        ))}
      </select>
    </Section>
  );

  return (
    <div className="filters">
      <div className="filters-head">
        <h3>Filters <small className="kn">ಫಿಲ್ಟರ್‌ಗಳು</small></h3>
        <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>{bi('Reset', 'ಮರುಹೊಂದಿಸಿ')}</button>
        {onClose && (
          <button type="button" className="btn btn-ghost btn-icon filters-close" onClick={onClose} aria-label="Close filters">
            <FaTimes />
          </button>
        )}
      </div>

      <div className="filters-scroll">
        <Section title="Looking to" kn="ಉದ್ದೇಶ">
          <div className="segmented">
            <button type="button" className={!draft.listingType ? 'on' : ''} onClick={() => set('listingType', '')}>All</button>
            {LISTING_TYPES.map((t) => (
              <button type="button" key={t.value} className={draft.listingType === t.value ? 'on' : ''} onClick={() => set('listingType', t.value)}>
                {t.buyLabel} <small className="kn">{t.buyKn}</small>
              </button>
            ))}
          </div>
        </Section>

        {byPincode ? <>{hotSection}{pincodeSection}{districtSection}</> : <>{districtSection}{hotSection}</>}

        <Section title="Taluk" kn="ತಾಲ್ಲೂಕು">
          <select className="input" value={draft.taluk} disabled={!district} onChange={(e) => setDraft((d) => ({ ...d, taluk: e.target.value, area: '' }))}>
            <option value="">{district ? `All taluks of ${district.name}` : 'Select a district first'}</option>
            {district?.taluks.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </Section>

        <Section
          title="Radius search"
          kn="ವ್ಯಾಪ್ತಿ"
          extra={hasGeo && <button type="button" className="link-btn" onClick={clearRadius}>Clear</button>}
        >
          {hasGeo ? (
            <div className="radius-box">
              <p className="radius-place">
                <FaMapMarkerAlt /> Within <strong>{draft.radius || 10} km</strong> of <strong>{draft.place || 'selected point'}</strong>
              </p>
              <input
                type="range" min="1" max="200" step="1" value={draft.radius || 10}
                onChange={(e) => set('radius', e.target.value)} aria-label="Radius in km"
              />
              <div className="chips chips-sm">
                {RADII.map((r) => (
                  <button type="button" key={r} className={`chip ${Number(draft.radius) === r ? 'on' : ''}`} onClick={() => set('radius', String(r))}>
                    {r} km
                  </button>
                ))}
              </div>
              {on('map') && <button type="button" className="btn btn-outline btn-sm btn-block" onClick={openMap}><FaMapMarkedAlt /> Change on map</button>}
            </div>
          ) : (
            <div className="radius-actions">
              <button type="button" className="btn btn-outline btn-sm" onClick={useMyLocation} disabled={busy}>
                <FaCrosshairs /> Near me <small className="kn">ನನ್ನ ಹತ್ತಿರ</small>
              </button>
              {on('map') && (
                <button type="button" className="btn btn-outline btn-sm" onClick={openMap}>
                  <FaMapMarkedAlt /> Pick on map
                </button>
              )}
              {district && (
                <button type="button" className="btn btn-outline btn-sm" onClick={useTalukCentre} disabled={busy}>
                  <FaMapMarkerAlt /> Around {draft.taluk || district.name}
                </button>
              )}
            </div>
          )}
        </Section>

        <Section title="Budget" kn="ಬಜೆಟ್ (₹)">
          <BudgetChips
            listingType={draft.listingType} minPrice={draft.minPrice} maxPrice={draft.maxPrice}
            // a buying budget: leave rentals out unless the visitor chose what they're looking for
            onPick={(max) => setDraft((d) => ({ ...d, minPrice: '', maxPrice: max, listingType: d.listingType || (max ? 'sale' : '') }))}
          />
          {on('budgetChips') && <p className="help">Or type your own range:</p>}
          <div className="input-row">
            <input className="input" type="number" min="0" inputMode="numeric" placeholder="Min ₹" value={draft.minPrice} onChange={(e) => set('minPrice', e.target.value)} />
            <span className="muted">to</span>
            <input className="input" type="number" min="0" inputMode="numeric" placeholder="Max ₹" value={draft.maxPrice} onChange={(e) => set('maxPrice', e.target.value)} />
          </div>
          {(draft.minPrice || draft.maxPrice) && (
            <p className="help">{draft.minPrice ? formatPrice(draft.minPrice) : 'Any'} – {draft.maxPrice ? formatPrice(draft.maxPrice) : 'Any'}</p>
          )}
        </Section>

        <Section title="Property type (BHK)" kn="ಮನೆ ಪ್ರಕಾರ">
          <div className="chips">
            {BHK_TYPES.map((b) => (
              <button type="button" key={b.value} className={`chip ${has('bhk', b.value) ? 'on' : ''}`} onClick={() => toggle('bhk', b.value)}>
                {b.label}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Duplex / triplex" kn="ಅಂತಸ್ತು">
          <div className="chips">
            {LEVELS.filter((l) => l.value !== 'single').map((l) => (
              <button type="button" key={l.value} className={`chip ${has('levels', l.value) ? 'on' : ''}`} onClick={() => toggle('levels', l.value)}>
                {l.en} <small className="kn">{l.kn}</small>
              </button>
            ))}
          </div>
        </Section>

        <Section title="Category" kn="ಆಸ್ತಿ ವರ್ಗ">
          <div className="chips">
            {CATEGORIES.map(({ value, en, kn, icon: Icon }) => (
              <button type="button" key={value} className={`chip ${has('category', value) ? 'on' : ''}`} onClick={() => toggle('category', value)}>
                <Icon /> {en} <small className="kn">{kn}</small>
              </button>
            ))}
          </div>
        </Section>

        <Section title="Property age" kn="ಕಟ್ಟಡದ ವಯಸ್ಸು">
          <div className="chips">
            {AGE_BUCKETS.map((a) => (
              <button type="button" key={a.value} className={`chip ${draft.age === a.value ? 'on' : ''}`} onClick={() => single('age', a.value)}>
                {a.en}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Site dimension (ft)" kn="ನಿವೇಶನದ ಅಳತೆ">
          <div className="chips">
            {DIMENSIONS.map((d) => (
              <button type="button" key={d} className={`chip ${draft.dimension === d ? 'on' : ''}`} onClick={() => single('dimension', d)}>
                {d.replace('x', ' × ')}
              </button>
            ))}
          </div>
          <input
            className="input input-sm" placeholder="Custom e.g. 35x50" value={DIMENSIONS.includes(draft.dimension) ? '' : draft.dimension}
            onChange={(e) => set('dimension', e.target.value.replace(/[^0-9xX×* ]/g, ''))} aria-label="Custom dimension"
          />
        </Section>

        <Section title="Area / extent" kn="ವಿಸ್ತೀರ್ಣ">
          <div className="input-row">
            <input className="input" type="number" min="0" step="any" placeholder="Min" value={draft.minArea} onChange={(e) => set('minArea', e.target.value)} />
            <input className="input" type="number" min="0" step="any" placeholder="Max" value={draft.maxArea} onChange={(e) => set('maxArea', e.target.value)} />
            <select className="input" value={draft.areaUnit} onChange={(e) => set('areaUnit', e.target.value)} aria-label="Area unit">
              {AREA_UNITS.map((u) => <option key={u.value} value={u.value}>{u.en}</option>)}
            </select>
          </div>
          <p className="help">Farmers: search by <b>acre</b> or <b>gunta</b> (1 acre = 40 gunta).</p>
        </Section>

        <Section title="Facing" kn="ದಿಕ್ಕು">
          <div className="chips chips-sm">
            {FACING.map((f) => (
              <button type="button" key={f.value} className={`chip ${has('facing', f.value) ? 'on' : ''}`} onClick={() => toggle('facing', f.value)}>
                {f.en} <small className="kn">{f.kn}</small>
              </button>
            ))}
          </div>
        </Section>
      </div>

      <div className="filters-foot">
        <button type="button" className="btn btn-primary btn-block" onClick={apply}>
          <span>Show properties<span className="kn kn-sep">ಅನ್ವಯಿಸಿ</span></span>
        </button>
      </div>

      <Modal open={mapOpen} onClose={() => setMapOpen(false)} title={bi('Pick a centre point', 'ಕೇಂದ್ರ ಸ್ಥಳ ಆಯ್ಕೆಮಾಡಿ')} wide>
        <LocationPicker value={mapPoint} onChange={setMapPoint} focus={mapFocus} radiusKm={Number(draft.radius) || 10} height={380} />
        <div className="input-row" style={{ marginTop: 12 }}>
          <label className="muted" htmlFor="radius-modal">Radius: <b>{draft.radius || 10} km</b></label>
          <input id="radius-modal" type="range" min="1" max="200" value={draft.radius || 10} onChange={(e) => set('radius', e.target.value)} style={{ flex: 1 }} />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={() => setMapOpen(false)}>Cancel</button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!mapPoint}
            onClick={() => {
              setCentre(mapPoint, mapPoint.label && mapPoint.label !== 'Pinned on map' ? mapPoint.label.split(',')[0] : 'pinned point');
              setMapOpen(false);
            }}
          >
            Use this location
          </button>
        </div>
      </Modal>
    </div>
  );
}
