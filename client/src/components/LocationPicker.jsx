import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Circle, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import toast from 'react-hot-toast';
import { FaCrosshairs, FaSearch } from 'react-icons/fa';
import { geocode, getCurrentPosition, KARNATAKA_CENTER } from '../utils/geo.js';
import { useLang } from '../context/LangContext.jsx';

export const pinIcon = L.divIcon({
  className: 'map-pin',
  html: '<span class="map-pin-dot"></span>',
  iconSize: [30, 40],
  iconAnchor: [15, 38],
  popupAnchor: [0, -34],
});

export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function ClickToPick({ onPick }) {
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], target.zoom ?? Math.max(map.getZoom(), 13), { duration: 0.7 });
  }, [target, map]);
  return null;
}

function FitRadius({ center, radiusKm }) {
  const map = useMap();
  useEffect(() => {
    if (center && radiusKm) {
      map.fitBounds(L.latLng(center.lat, center.lng).toBounds(radiusKm * 2000), { padding: [20, 20] });
    }
  }, [center?.lat, center?.lng, radiusKm, map]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/**
 * Map where the user drops / drags a pin. Includes place search (OpenStreetMap) and "use my location".
 * value: {lat, lng} | null.  focus: {lat, lng, zoom} to move the map without placing a pin.
 */
export default function LocationPicker({ value, onChange, focus, radiusKm, height = 340, hint = true }) {
  const { bi, tr } = useLang();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [busy, setBusy] = useState(false);
  const [target, setTarget] = useState(null);

  // Only re-centre when the focus point actually changes (callers often pass a fresh object)
  useEffect(() => {
    if (focus) setTarget({ lat: focus.lat, lng: focus.lng, zoom: focus.zoom });
  }, [focus?.lat, focus?.lng, focus?.zoom]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = value || focus || KARNATAKA_CENTER;
  const startZoom = value ? 14 : focus ? focus.zoom ?? 11 : 7;

  const search = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;
    setBusy(true);
    try {
      const r = await geocode(`${query}, Karnataka`);
      setResults(r);
      if (!r.length) toast.error('No place found. Try a nearby town or village name.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const choose = (r) => {
    setResults([]);
    setQuery(r.label.split(',').slice(0, 2).join(','));
    onChange({ lat: r.lat, lng: r.lng, label: r.label });
    setTarget({ lat: r.lat, lng: r.lng, zoom: 14 });
  };

  const locate = async () => {
    setBusy(true);
    try {
      const pos = await getCurrentPosition();
      onChange({ ...pos, label: 'My location' });
      setTarget({ ...pos, zoom: 15 });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="picker">
      <div className="picker-tools">
        <div className="picker-search">
          <FaSearch aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && search(e)}
            placeholder={tr('Search village / area / town…', 'Search village / area / town… ಸ್ಥಳ ಹುಡುಕಿ')}
            aria-label="Search a place"
          />
          <button type="button" className="btn btn-sm btn-yellow" onClick={search} disabled={busy}>
            Search
          </button>
        </div>
        <button type="button" className="btn btn-sm btn-outline" onClick={locate} disabled={busy}>
          <FaCrosshairs /> My location
        </button>
        {results.length > 0 && (
          <ul className="picker-results">
            {results.map((r) => (
              <li key={`${r.lat},${r.lng}`}>
                <button type="button" onClick={() => choose(r)}>{r.label}</button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="picker-map" style={{ height }}>
        <MapContainer center={[start.lat, start.lng]} zoom={startZoom} scrollWheelZoom style={{ height: '100%' }}>
          <TileLayer url={TILE_URL} attribution={TILE_ATTR} />
          <ClickToPick onPick={(p) => onChange({ ...p, label: 'Pinned on map' })} />
          <FlyTo target={target} />
          {value && (
            <Marker
              position={[value.lat, value.lng]}
              icon={pinIcon}
              draggable
              eventHandlers={{
                dragend: (e) => {
                  const ll = e.target.getLatLng();
                  onChange({ lat: ll.lat, lng: ll.lng, label: 'Pinned on map' });
                },
              }}
            />
          )}
          {value && radiusKm ? (
            <>
              <Circle
                center={[value.lat, value.lng]}
                radius={radiusKm * 1000}
                pathOptions={{ color: '#D7261E', weight: 2, fillColor: '#FFC72C', fillOpacity: 0.18 }}
              />
              <FitRadius center={value} radiusKm={radiusKm} />
            </>
          ) : null}
        </MapContainer>
      </div>
      {hint && (
        <p className="picker-hint">
          {value
            ? `📍 ${value.lat.toFixed(5)}, ${value.lng.toFixed(5)} — drag the pin to adjust`
            : bi('Tap on the map to drop a pin', 'ನಕ್ಷೆಯ ಮೇಲೆ ಸ್ಥಳ ಆಯ್ಕೆ ಮಾಡಿ')}
        </p>
      )}
    </div>
  );
}
