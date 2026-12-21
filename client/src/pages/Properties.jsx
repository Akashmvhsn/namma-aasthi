import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaSlidersH, FaThLarge, FaMap, FaTimes } from 'react-icons/fa';
import api, { errMsg } from '../api/client.js';
import { useLocations } from '../hooks/useLocations.js';
import FilterPanel from '../components/FilterPanel.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import ResultsMap from '../components/ResultsMap.jsx';
import QuoteBanner from '../components/QuoteBanner.jsx';
import BudgetChips from '../components/BudgetChips.jsx';
import { EmptyState, Loader, Pagination } from '../components/Common.jsx';
import { bi, useLang } from '../context/LangContext.jsx';
import { useFeatures } from '../context/FeaturesContext.jsx';
import {
  AGE_MAP, AREA_UNIT_MAP, BHK_MAP, CATEGORY_MAP, FACING_MAP, LEVEL_MAP, LISTING_MAP, SORTS, canonicalCategory,
} from '../data/constants.js';
import { formatPrice } from '../utils/format.js';
import { areaLabel } from '../utils/areas.js';

const PAGE_SIZE = 12;

function toApiParams(f) {
  const p = { ...f, limit: PAGE_SIZE };
  if (p.age) {
    const b = AGE_MAP[p.age];
    if (b) {
      p.minAge = b.min;
      if (b.max != null) p.maxAge = b.max;
    }
  }
  delete p.age;
  delete p.place;
  return p;
}

const clean = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== '' && v != null));

function activeChips(f, areas, byPincode) {
  const chips = [];
  const csvLabels = (v, map, key = 'en') => v.split(',').map((x) => map[x]?.[key] || map[x]?.label || x).join(', ');
  if (f.q) chips.push({ label: `“${f.q}”`, keys: ['q'] });
  if (f.listingType) chips.push({ label: bi(LISTING_MAP[f.listingType]?.en, LISTING_MAP[f.listingType]?.kn), keys: ['listingType'] });
  areas.forEach((a) => {
    const rest = areas.filter((x) => x !== a).map((x) => x.id).join(',');
    chips.push({ label: byPincode ? `${a.name} ${a.pincode}` : f.district ? a.name : areaLabel(a), keys: ['area'], patch: { area: rest } });
  });
  if (f.pincode) chips.push({ label: `${bi('Pincode', 'ಪಿನ್ ಕೋಡ್')} ${f.pincode}`, keys: ['pincode'] });
  if (f.district) chips.push({ label: f.district, keys: ['district', 'taluk'] });
  if (f.taluk) chips.push({ label: `${f.taluk} taluk`, keys: ['taluk'] });
  if (f.lat && f.lng) chips.push({ label: `${f.radius || 10} km around ${f.place || 'point'}`, keys: ['lat', 'lng', 'radius', 'place'] });
  if (f.category) chips.push({ label: csvLabels(f.category, CATEGORY_MAP), keys: ['category'] });
  if (f.bhk) chips.push({ label: csvLabels(f.bhk, BHK_MAP, 'label'), keys: ['bhk'] });
  if (f.levels) chips.push({ label: csvLabels(f.levels, LEVEL_MAP), keys: ['levels'] });
  if (f.minPrice || f.maxPrice) {
    const label = !f.minPrice ? `Under ${formatPrice(f.maxPrice)}` : `${formatPrice(f.minPrice)} – ${f.maxPrice ? formatPrice(f.maxPrice) : 'Any'}`;
    chips.push({ label, keys: ['minPrice', 'maxPrice'] });
  }
  if (f.age) chips.push({ label: `Age: ${AGE_MAP[f.age]?.en || f.age}`, keys: ['age'] });
  if (f.dimension) chips.push({ label: `${f.dimension} ft`, keys: ['dimension'] });
  if (f.minArea || f.maxArea) {
    const u = AREA_UNIT_MAP[f.areaUnit || 'sqft']?.en;
    chips.push({ label: `${f.minArea || 0} – ${f.maxArea || '∞'} ${u}`, keys: ['minArea', 'maxArea', 'areaUnit'] });
  }
  if (f.facing) chips.push({ label: `${csvLabels(f.facing, FACING_MAP)} facing`, keys: ['facing'] });
  return chips;
}

/** Page title: where the visitor is looking. */
function placeName(f, areas, district) {
  if (areas.length === 1) return bi(areaLabel(areas[0]), areas[0].kn);
  if (areas.length > 1) {
    // one name in several cities: "Vidyanagar (Dharwad, Davanagere, Shivamogga)"
    if (areas.every((a) => a.name === areas[0].name)) return `${bi(areas[0].name, areas[0].kn)} (${areas.map((a) => a.district).join(', ')})`;
    return areas.length > 3 ? `${areas.length} areas` : areas.map((a) => a.name).join(', ');
  }
  if (f.pincode) return `${bi('Pincode', 'ಪಿನ್ ಕೋಡ್')} ${f.pincode}`;
  if (f.taluk) return `${f.taluk}, ${f.district}`;
  return district ? bi(district.name, district.kn) : bi('All of Karnataka', 'ಕರ್ನಾಟಕ');
}

export default function Properties() {
  const [params, setParams] = useSearchParams();
  const key = params.toString();
  const { on } = useFeatures();
  const byPincode = on('pincodeSearch');
  const filters = useMemo(() => {
    const f = Object.fromEntries(new URLSearchParams(key).entries());
    if (f.category) f.category = [...new Set(f.category.split(',').map(canonicalCategory))].join(','); // links from when villas were separate
    if (!byPincode) delete f.pincode;
    return f;
  }, [key, byPincode]);
  const { getDistrict, hotAreas } = useLocations();
  useLang();
  const [data, setData] = useState({ items: [], total: 0, pages: 0, page: 1 });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');
  const mapView = view === 'map' && on('map');
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    api
      .get('/properties', { params: toApiParams(filters) })
      .then((r) => alive && setData(r.data))
      .catch((err) => alive && toast.error(errMsg(err)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [filters]);

  useEffect(() => {
    document.body.style.overflow = drawer ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawer]);

  const update = (patch) => setParams(clean({ ...filters, ...patch, page: patch.page ?? '' }));
  const applyFilters = (f) => setParams(clean({ q: filters.q, sort: filters.sort, ...f }));
  const removeKeys = (keys) => update(Object.fromEntries(keys.map((k) => [k, ''])));

  const areaIds = (filters.area || '').split(',');
  const areas = hotAreas.filter((a) => areaIds.includes(a.id));
  const chips = activeChips(filters, areas, byPincode);
  const district = getDistrict(filters.district);
  const hasGeo = filters.lat && filters.lng;
  const centre = hasGeo ? { lat: Number(filters.lat), lng: Number(filters.lng) } : null;

  const heading = placeName(filters, areas, district);

  return (
    <div className="container browse">
      <aside className={`browse-filters ${drawer ? 'open' : ''}`}>
        <FilterPanel filters={filters} onApply={applyFilters} onClose={drawer ? () => setDrawer(false) : undefined} />
      </aside>
      {drawer && <div className="drawer-backdrop" onClick={() => setDrawer(false)} aria-hidden="true" />}

      <section className="browse-main">
        <div className="browse-head">
          <div>
            <h1>{heading}</h1>
            <p className="muted">
              {loading ? 'Searching…' : `${data.total.toLocaleString('en-IN')} properties found`}
              <span className="kn kn-sep">{loading ? 'ಹುಡುಕಲಾಗುತ್ತಿದೆ' : `${data.total} ಆಸ್ತಿಗಳು ಲಭ್ಯ`}</span>
            </p>
          </div>
          <div className="browse-tools">
            <button type="button" className="btn btn-outline btn-filters" onClick={() => setDrawer(true)}>
              <FaSlidersH /> Filters {chips.length > 0 && <span className="count-badge">{chips.length}</span>}
            </button>
            <select className="input input-sm" value={filters.sort || 'newest'} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort">
              {SORTS.map((s) => (
                <option key={s.value} value={s.value} disabled={s.value === 'nearest' && !hasGeo}>{s.en}</option>
              ))}
            </select>
            {on('map') && (
              <div className="segmented segmented-sm">
                <button type="button" className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')} aria-label="Grid view"><FaThLarge /></button>
                <button type="button" className={view === 'map' ? 'on' : ''} onClick={() => setView('map')} aria-label="Map view"><FaMap /></button>
              </div>
            )}
          </div>
        </div>

        {on('budgetChips') && (
          <div className="budget-quick">
            <span className="budget-quick-label">Budget <small className="kn">ಬಜೆಟ್</small></span>
            <BudgetChips
              listingType={filters.listingType} minPrice={filters.minPrice} maxPrice={filters.maxPrice}
              onPick={(max) => update({ minPrice: '', maxPrice: max, listingType: filters.listingType || (max ? 'sale' : '') })}
            />
          </div>
        )}

        {chips.length > 0 && (
          <div className="active-chips">
            {chips.map((c) => (
              <button type="button" key={c.label + c.keys[0]} className="chip on" onClick={() => (c.patch ? update(c.patch) : removeKeys(c.keys))}>
                {c.label} <FaTimes />
              </button>
            ))}
            <button type="button" className="link-btn" onClick={() => setParams({})}>Clear all</button>
          </div>
        )}

        {loading ? (
          <Loader />
        ) : data.items.length === 0 ? (
          <EmptyState icon="🔍" title="No properties match your filters" kn="ಯಾವುದೇ ಆಸ್ತಿ ಸಿಕ್ಕಿಲ್ಲ — ಫಿಲ್ಟರ್ ಬದಲಿಸಿ ನೋಡಿ">
            <p className="muted">Try a nearby area{byPincode ? ' or pincode' : ''}, a bigger radius or a wider price range.</p>
            <button type="button" className="btn btn-outline" onClick={() => setParams({})}>Clear filters</button>
          </EmptyState>
        ) : mapView ? (
          <ResultsMap items={data.items} centre={centre} radiusKm={hasGeo ? Number(filters.radius) || 10 : null} />
        ) : (
          <div className="grid-cards">
            {data.items.map((p, i) => <PropertyCard key={p._id} property={p} tone={i} />)}
          </div>
        )}

        <Pagination page={data.page} pages={data.pages} onChange={(page) => update({ page: String(page) })} />
        {on('quotes') && <div className="browse-quote"><QuoteBanner variant="strip" /></div>}
      </section>
    </div>
  );
}
