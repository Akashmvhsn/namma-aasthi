// Free geocoding via OpenStreetMap Nominatim (no API key). Searches only when the user submits,
// results are cached, and the search is restricted to the Karnataka bounding box.
export const KARNATAKA_CENTER = { lat: 14.52, lng: 75.72 };
const cache = new Map();

export async function geocode(query, limit = 5) {
  const q = query.trim();
  if (!q) return [];
  const key = `${q.toLowerCase()}|${limit}`;
  if (cache.has(key)) return cache.get(key);
  const url =
    'https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&bounded=1' +
    `&viewbox=73.8,18.7,78.8,11.3&limit=${limit}&q=${encodeURIComponent(q)}`;
  const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
  if (!res.ok) throw new Error('Location search failed');
  const data = await res.json();
  const out = data.map((r) => ({ lat: Number(r.lat), lng: Number(r.lon), label: r.display_name }));
  cache.set(key, out);
  return out;
}

export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Location is not supported in this browser'));
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(new Error(err.code === 1 ? 'Location permission denied' : 'Could not get your location')),
      { enableHighAccuracy: true, timeout: 12000 }
    );
  });
}
