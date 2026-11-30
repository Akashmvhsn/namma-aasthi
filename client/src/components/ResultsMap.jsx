import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { pinIcon, TILE_ATTR, TILE_URL } from './LocationPicker.jsx';
import { formatPrice, priceSuffix, propertySummary } from '../utils/format.js';
import { mediaUrl } from '../api/client.js';
import { KARNATAKA_CENTER } from '../utils/geo.js';

function FitAll({ points, centre, radiusKm }) {
  const map = useMap();
  const key = points.map((p) => p.join(',')).join('|');
  useEffect(() => {
    if (centre && radiusKm) {
      map.fitBounds(L.latLng(centre.lat, centre.lng).toBounds(radiusKm * 2000), { padding: [20, 20] });
    } else if (points.length) {
      map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 14 });
    }
  }, [key, centre?.lat, centre?.lng, radiusKm, map]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** Map view of search results (current page). */
export default function ResultsMap({ items, centre, radiusKm }) {
  const withGeo = items.filter((p) => p.geo?.coordinates?.length === 2);
  const points = withGeo.map((p) => [p.geo.coordinates[1], p.geo.coordinates[0]]);

  return (
    <div className="results-map">
      <MapContainer center={[KARNATAKA_CENTER.lat, KARNATAKA_CENTER.lng]} zoom={7} scrollWheelZoom style={{ height: '100%' }}>
        <TileLayer url={TILE_URL} attribution={TILE_ATTR} />
        <FitAll points={points} centre={centre} radiusKm={radiusKm} />
        {centre && radiusKm && (
          <Circle center={[centre.lat, centre.lng]} radius={radiusKm * 1000} pathOptions={{ color: '#D7261E', weight: 2, fillColor: '#FFC72C', fillOpacity: 0.12 }} />
        )}
        {withGeo.map((p) => (
          <Marker key={p._id} position={[p.geo.coordinates[1], p.geo.coordinates[0]]} icon={pinIcon}>
            <Popup>
              <Link to={`/property/${p._id}`} className="map-popup">
                {p.images?.[0]?.url && <img src={mediaUrl(p.images[0].url)} alt="" />}
                <strong>{formatPrice(p.price)}{priceSuffix(p.listingType)}</strong>
                <span>{p.title}</span>
                <small>{propertySummary(p)}</small>
              </Link>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
