import { DISTRICT_MAP, KARNATAKA_BOUNDS } from '../data/karnataka.js';
import {
  LISTING_TYPES, CATEGORIES, BHK_TYPES, BHK_REQUIRED_CATEGORIES, BHK_OPTIONAL_CATEGORIES,
  LAND_CATEGORIES, FARM_CATEGORIES, AREA_UNITS, FURNISHING, FACING, CONSTRUCTION_STATUS,
  WATER_SOURCES, SOIL_TYPES, LAND_CONVERSION, AMENITIES,
} from '../data/constants.js';
import { ApiError } from './http.js';

const str = (v, max = 200) => (v == null ? '' : String(v).trim().slice(0, max));
const num = (v) => {
  if (v === '' || v == null) return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
};
const bool = (v) => v === true || v === 'true' || v === 1 || v === '1';
const oneOf = (v, list) => (list.includes(v) ? v : undefined);
const listOf = (v, list) => (Array.isArray(v) ? [...new Set(v.filter((x) => list.includes(x)))] : []);

export const normalisePhone = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
};

/**
 * Validates and cleans the property payload sent by the client.
 * Returns an object containing every editable key (undefined = unset) so it can be
 * Object.assign-ed onto an existing document on update.
 */
export function parsePropertyInput(raw = {}) {
  const errors = [];
  const d = {};

  d.title = str(raw.title, 120);
  if (d.title.length < 5) errors.push('Title must be at least 5 characters');

  d.description = str(raw.description, 5000);
  if (d.description.length < 20) errors.push('Description must be at least 20 characters');

  d.listingType = oneOf(raw.listingType, LISTING_TYPES);
  if (!d.listingType) errors.push('Choose Sale, Rent or Lease');

  d.category = oneOf(raw.category, CATEGORIES);
  if (!d.category) errors.push('Choose a property type');

  const isLand = LAND_CATEGORIES.includes(d.category);
  const isFarm = FARM_CATEGORIES.includes(d.category);

  d.bhk = oneOf(raw.bhk, BHK_TYPES);
  if (BHK_REQUIRED_CATEGORIES.includes(d.category) && !d.bhk) errors.push('Select BHK (1RK, 1BHK, 2BHK...)');
  if (![...BHK_REQUIRED_CATEGORIES, ...BHK_OPTIONAL_CATEGORIES].includes(d.category)) d.bhk = undefined;

  d.price = num(raw.price);
  if (!(d.price > 0) || d.price > 1e11) errors.push('Enter a valid price');
  d.priceNegotiable = bool(raw.priceNegotiable);
  d.deposit = d.listingType === 'rent' ? num(raw.deposit) : undefined;
  if (Number.isNaN(d.deposit) || d.deposit < 0) errors.push('Enter a valid deposit');

  const areaValue = num(raw.area?.value);
  const areaUnit = oneOf(raw.area?.unit, Object.keys(AREA_UNITS)) || 'sqft';
  if (!(areaValue > 0)) errors.push('Enter the area / extent of the property');
  d.area = { value: areaValue, unit: areaUnit };

  const length = num(raw.dimensions?.length);
  const breadth = num(raw.dimensions?.breadth);
  if (length > 0 && breadth > 0) d.dimensions = { length, breadth };
  else if (length || breadth) errors.push('Enter both length and breadth for dimensions');
  else d.dimensions = undefined;

  if (isLand) {
    d.ageYears = undefined;
    d.constructionStatus = undefined;
    d.furnishing = undefined;
    d.bathrooms = undefined;
    d.floor = undefined;
  } else {
    d.constructionStatus = oneOf(raw.constructionStatus, CONSTRUCTION_STATUS) || 'ready';
    d.ageYears = d.constructionStatus === 'under_construction' ? 0 : num(raw.ageYears);
    if (Number.isNaN(d.ageYears) || d.ageYears < 0 || d.ageYears > 200) errors.push('Enter a valid property age');
    d.furnishing = oneOf(raw.furnishing, FURNISHING);
    d.bathrooms = num(raw.bathrooms);
    if (Number.isNaN(d.bathrooms) || d.bathrooms < 0 || d.bathrooms > 50) errors.push('Enter a valid number of bathrooms');
    d.floor = str(raw.floor, 30) || undefined;
  }

  d.facing = oneOf(raw.facing, FACING);
  d.parking = isLand ? false : bool(raw.parking);
  d.amenities = isLand ? [] : listOf(raw.amenities, AMENITIES);

  if (isFarm) {
    const f = raw.farm || {};
    d.farm = {
      waterSource: listOf(f.waterSource, WATER_SOURCES),
      soilType: oneOf(f.soilType, SOIL_TYPES),
      crops: str(f.crops, 200) || undefined,
      roadAccess: bool(f.roadAccess),
      electricity: bool(f.electricity),
      surveyNumber: str(f.surveyNumber, 50) || undefined,
      rtcAvailable: bool(f.rtcAvailable),
      landConversion: oneOf(f.landConversion, LAND_CONVERSION),
    };
  } else {
    d.farm = undefined;
  }

  // Location
  const loc = raw.location || {};
  const district = DISTRICT_MAP.get(loc.district);
  if (!district) errors.push('Select a district');
  const taluk = district?.taluks.includes(loc.taluk) ? loc.taluk : null;
  if (district && !taluk) errors.push('Select a taluk');
  const locality = str(loc.locality, 100);
  if (locality.length < 2) errors.push('Enter the locality / village name');
  const pincode = str(loc.pincode, 6);
  if (pincode && !/^5[6-9]\d{4}$/.test(pincode)) errors.push('Enter a valid Karnataka pincode (starts with 56-59)');
  d.location = {
    district: district?.name,
    taluk,
    locality,
    address: str(loc.address, 300) || undefined,
    pincode: pincode || undefined,
  };

  const lat = num(raw.geo?.lat);
  const lng = num(raw.geo?.lng);
  const b = KARNATAKA_BOUNDS;
  if (!(lat >= b.minLat && lat <= b.maxLat && lng >= b.minLng && lng <= b.maxLng)) {
    errors.push('Pin the property location on the map (inside Karnataka)');
  }
  d.geo = { type: 'Point', coordinates: [lng, lat] };

  if (raw.contactPhone) {
    const phone = normalisePhone(raw.contactPhone);
    if (!phone) errors.push('Enter a valid 10-digit mobile number');
    d.contactPhone = phone || undefined;
  } else {
    d.contactPhone = undefined;
  }

  if (errors.length) throw new ApiError(400, errors[0], errors);
  return d;
}
