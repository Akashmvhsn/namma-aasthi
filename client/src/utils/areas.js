/** Karnataka pincodes run from 56xxxx to 59xxxx. */
export const PINCODE_RX = /^5[6-9]\d{4}$/;

/** "Whitefield, Bengaluru Urban", or just "Hassan" for a whole town. */
export const areaLabel = (a) => (a.name === a.district ? a.name : `${a.name}, ${a.district}`);

const plain = (s) => s.toLowerCase().replace(/[\s.,-]+/g, '');

/**
 * Turns what a visitor typed into search filters:
 * "560066" → { pincode }, "Whitefield" or "ವೈಟ್‌ಫೀಲ್ಡ್" → { area }, anything else → { q }.
 * A name used in several cities (Vidyanagar) gives all of them, or only the chosen district's.
 */
export function areaQuery(text, hotAreas, district) {
  const t = text.trim();
  if (!t) return {};
  const pin = t.match(/\b\d{6}\b/);
  if (pin) return { pincode: pin[0] };
  const hits = hotAreas.filter((a) => [areaLabel(a), a.name, a.kn].some((x) => plain(x) === plain(t)));
  const here = district ? hits.filter((a) => a.district === district) : hits;
  const found = here.length ? here : hits;
  return found.length ? { area: found.map((a) => a.id).join(',') } : { q: t };
}
