import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../api/client.js';

const EMPTY = { districts: [], hotCities: [] };
let cache = null;
let pending = null;

const load = () => {
  if (!pending) {
    pending = api
      .get('/meta/locations', { params: { v: 2 } }) // v: browsers keep this reply for a day; change it when its shape changes
      .then((r) => {
        cache = { districts: r.data.districts, hotCities: r.data.hotCities || [] };
        return cache;
      })
      .catch((err) => {
        pending = null;
        throw err;
      });
  }
  return pending;
};

/** Karnataka districts + taluks, and the hot cities / areas (fetched once from the API, then cached). */
export function useLocations() {
  const [{ districts, hotCities }, setData] = useState(cache || EMPTY);

  useEffect(() => {
    if (cache) return undefined;
    let alive = true;
    load()
      .then((d) => alive && setData(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const getDistrict = useCallback((name) => districts.find((d) => d.name === name), [districts]);
  /** Every hot area in one list, each with its city's name. */
  const hotAreas = useMemo(() => hotCities.flatMap((c) => c.areas.map((a) => ({ ...a, city: c.name }))), [hotCities]);
  return { districts, getDistrict, hotCities, hotAreas, loading: !districts.length };
}
