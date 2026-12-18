export const LISTING_TYPES = ['sale', 'rent', 'lease'];

// Categories people can post today. Older listings may still use a retired category, so the database
// and search keep accepting ALL_CATEGORIES; new and edited ads must use CATEGORIES.
export const CATEGORIES = ['apartment', 'house', 'villa', 'plot', 'agricultural'];
export const RETIRED_CATEGORIES = ['farmhouse', 'commercial', 'pg'];
export const ALL_CATEGORIES = [...CATEGORIES, ...RETIRED_CATEGORIES];
export const BHK_REQUIRED_CATEGORIES = ['apartment', 'house', 'villa'];
export const BHK_OPTIONAL_CATEGORIES = ['farmhouse'];
export const LAND_CATEGORIES = ['plot', 'agricultural']; // no building age / furnishing
export const FARM_CATEGORIES = ['agricultural', 'farmhouse'];

export const BHK_TYPES = ['1rk', '1bhk', '2bhk', '3bhk', '4bhk', '5bhk+'];
// How many floors a home has (flats, houses and villas): single floor, duplex or triplex
export const LEVELS = ['single', 'duplex', 'triplex'];

// Conversion factor of each unit to square feet.
// 1 acre = 40 guntas = 100 cents = 43,560 sq.ft (units used across Karnataka).
export const AREA_UNITS = {
  sqft: 1,
  sqyd: 9,
  sqm: 10.7639,
  cent: 435.6,
  gunta: 1089,
  acre: 43560,
  hectare: 107639.104,
};

export const FURNISHING = ['unfurnished', 'semi', 'full'];
export const FACING = ['east', 'west', 'north', 'south', 'north-east', 'north-west', 'south-east', 'south-west'];
export const CONSTRUCTION_STATUS = ['ready', 'under_construction'];
export const WATER_SOURCES = ['borewell', 'openwell', 'canal', 'river', 'lake', 'rainfed'];
export const SOIL_TYPES = ['red', 'black', 'laterite', 'alluvial', 'sandy'];
export const LAND_CONVERSION = ['agricultural', 'dc_converted', 'in_progress'];
export const AMENITIES = [
  'lift', 'power_backup', 'security', 'gym', 'pool', 'garden', 'rwh', 'borewell',
  'cauvery_water', 'gated', 'clubhouse', 'play_area', 'cctv', 'solar', 'gas_pipeline',
];
export const STATUSES = ['active', 'sold', 'inactive'];

// Two kinds of public account. "user" (owner) may have USER_POST_LIMIT available ads at a time; "agent" has no limit.
export const ACCOUNT_TYPES = ['user', 'agent'];
export const USER_POST_LIMIT = 3;

export const MIN_IMAGES = 2;
export const MAX_IMAGES = 10;
export const MAX_IMAGE_MB = 10;
// Change MAX_VIDEO_MB in server/.env (and client/src/data/constants.js).
export const MAX_VIDEO_MB = Number(process.env.MAX_VIDEO_MB) || 30;
