import { useCallback, useEffect, useState } from 'react';
import api from '../api/client.js';

let cache = null;
let pending = null;

const load = () => {
  if (!pending) {
    pending = api
      .get('/meta/locations')
      .then((r) => {
        cache = r.data.districts;
        return cache;
      })
      .catch((err) => {
        pending = null;
        throw err;
      });
  }
  return pending;
};

/** Karnataka districts + taluks (fetched once from the API, then cached). */
export function useLocations() {
  const [districts, setDistricts] = useState(cache || []);

  useEffect(() => {
    if (cache) return undefined;
    let alive = true;
    load()
      .then((d) => alive && setDistricts(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const getDistrict = useCallback((name) => districts.find((d) => d.name === name), [districts]);
  return { districts, getDistrict, loading: !districts.length };
}
