import { AREA_UNIT_MAP, BHK_MAP, BHK_REQUIRED, CATEGORY_MAP, LEVEL_MAP, LISTING_MAP } from '../data/constants.js';
import { bi } from '../context/LangContext.jsx';

const round = (v, d = 2) => {
  const p = 10 ** d;
  return String(Math.round(v * p) / p);
};

/** ₹ 45 Lakh, ₹ 1.25 Cr, ₹ 18,000 */
export function formatPrice(n) {
  if (n == null || Number.isNaN(Number(n))) return '';
  const v = Number(n);
  if (v >= 1e7) return `₹${round(v / 1e7)} Cr`;
  if (v >= 1e5) return `₹${round(v / 1e5)} Lakh`;
  return `₹${v.toLocaleString('en-IN')}`;
}

export const priceSuffix = (listingType) => (listingType === 'rent' ? '/month' : '');

export function formatArea(area) {
  if (!area?.value) return '';
  const unit = AREA_UNIT_MAP[area.unit] || AREA_UNIT_MAP.sqft;
  return `${Number(area.value).toLocaleString('en-IN')} ${unit.en}`;
}

/** Acres + guntas for farm land, e.g. 43560*3.5 sqft -> "3 Acre 20 Gunta" */
export function acreGunta(areaSqft) {
  if (!areaSqft) return '';
  const totalGunta = Math.round(areaSqft / 1089);
  const acres = Math.floor(totalGunta / 40);
  const guntas = totalGunta % 40;
  return [acres && `${acres} Acre`, guntas && `${guntas} Gunta`].filter(Boolean).join(' ') || '< 1 Gunta';
}

/** Sale price per the unit the owner used (₹2.5 Lakh / acre, ₹4,500 / sq.ft). Not for homes: a flat or house / villa has only a total price. */
export function pricePerUnit(p) {
  if (!p?.price || p.listingType !== 'sale' || BHK_REQUIRED.includes(p.category)) return '';
  const unit = AREA_UNIT_MAP[p.area?.unit];
  const value = Number(p.area?.value);
  if (unit && unit.value !== 'sqft' && value > 0) return `${formatPrice(Math.round(p.price / value))} / ${unit.en.toLowerCase()}`;
  if (!p.areaSqft) return '';
  if (['agricultural', 'farmhouse'].includes(p.category) && p.areaSqft >= 43560 / 4) {
    return `${formatPrice(p.price / (p.areaSqft / 43560))} / acre`;
  }
  return `₹${Math.round(p.price / p.areaSqft).toLocaleString('en-IN')} / sq.ft`;
}

export const bhkLabel = (v) => BHK_MAP[v]?.label || '';
/** "Duplex" / "Triplex"; nothing for single-floor homes */
export const levelsLabel = (v) => (v && v !== 'single' ? LEVEL_MAP[v]?.en || '' : '');
export const categoryLabel = (v) => CATEGORY_MAP[v]?.en || v;
export const listingLabel = (v) => LISTING_MAP[v] || { en: v, kn: v };

export function timeAgo(date) {
  const d = new Date(date);
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const days = Math.floor(h / 24);
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days} days ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const formatTime = (date) =>
  new Date(date).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

export function formatDay(date) {
  const d = new Date(date);
  const today = new Date();
  const yest = new Date(Date.now() - 86400000);
  if (d.toDateString() === today.toDateString()) return bi('Today', 'ಇಂದು');
  if (d.toDateString() === yest.toDateString()) return bi('Yesterday', 'ನಿನ್ನೆ');
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';

export const formatDistance = (metres) =>
  metres == null ? '' : metres < 1000 ? `${Math.round(metres)} m away` : `${round(metres / 1000, 1)} km away`;

export function propertySummary(p) {
  return [bhkLabel(p.bhk), levelsLabel(p.levels), categoryLabel(p.category), formatArea(p.area)].filter(Boolean).join(' · ');
}
