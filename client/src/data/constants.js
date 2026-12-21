import {
  FaBuilding, FaHome, FaVectorSquare, FaTractor, FaWarehouse, FaStore, FaBed,
} from 'react-icons/fa';

export const LISTING_TYPES = [
  { value: 'sale', en: 'Sale', kn: 'ಮಾರಾಟ', buyLabel: 'Buy', buyKn: 'ಖರೀದಿ' },
  { value: 'rent', en: 'Rent', kn: 'ಬಾಡಿಗೆ', buyLabel: 'Rent', buyKn: 'ಬಾಡಿಗೆ' },
  { value: 'lease', en: 'Lease', kn: 'ಭೋಗ್ಯ', buyLabel: 'Lease', buyKn: 'ಭೋಗ್ಯ' },
];

// Categories people can post and search
export const CATEGORIES = [
  { value: 'apartment', en: 'Apartment / Flat', kn: 'ಫ್ಲಾಟ್', icon: FaBuilding },
  { value: 'house', en: 'Independent House / Villa', kn: 'ಮನೆ / ವಿಲ್ಲಾ', icon: FaHome },
  { value: 'commercial', en: 'Commercial Space', kn: 'ವಾಣಿಜ್ಯ ಸ್ಥಳ', icon: FaStore },
  { value: 'plot', en: 'Site / Plot', kn: 'ನಿವೇಶನ', icon: FaVectorSquare },
  { value: 'agricultural', en: 'Agricultural Land', kn: 'ಕೃಷಿ ಭೂಮಿ', icon: FaTractor },
];
// No longer offered; kept only so older listings still show a label
const RETIRED_CATEGORIES = [
  { value: 'villa', en: 'Independent House / Villa', kn: 'ಮನೆ / ವಿಲ್ಲಾ', icon: FaHome }, // now part of 'house'
  { value: 'farmhouse', en: 'Farm House', kn: 'ತೋಟದ ಮನೆ', icon: FaWarehouse },
  { value: 'pg', en: 'PG / Hostel', kn: 'ಪಿಜಿ / ವಸತಿ', icon: FaBed },
];

/** Villas used to be a category of their own; older ads and links may still say 'villa'. */
export const canonicalCategory = (value) => (value === 'villa' ? 'house' : value);

export const BHK_REQUIRED = ['apartment', 'house', 'villa'];
export const BHK_ALLOWED = ['apartment', 'house', 'villa', 'farmhouse'];
export const LAND_CATEGORIES = ['plot', 'agricultural'];
export const FARM_CATEGORIES = ['agricultural', 'farmhouse'];

export const BHK_TYPES = [
  { value: '1rk', label: '1 RK' },
  { value: '1bhk', label: '1 BHK' },
  { value: '2bhk', label: '2 BHK' },
  { value: '3bhk', label: '3 BHK' },
  { value: '4bhk', label: '4 BHK' },
  { value: '5bhk+', label: '5+ BHK' },
];

// How many floors a home has. Asked for flats and houses / villas (optional).
export const LEVELS = [
  { value: 'single', en: 'Single floor', kn: 'ಒಂದೇ ಅಂತಸ್ತು' },
  { value: 'duplex', en: 'Duplex', kn: 'ಡ್ಯೂಪ್ಲೆಕ್ಸ್' },
  { value: 'triplex', en: 'Triplex', kn: 'ಟ್ರಿಪ್ಲೆಕ್ಸ್' },
];

// factor = sq.ft per unit. 1 acre = 40 guntas = 100 cents = 43,560 sq.ft
export const AREA_UNITS = [
  { value: 'sqft', en: 'Sq. ft', kn: 'ಚದರ ಅಡಿ', factor: 1 },
  { value: 'sqyd', en: 'Sq. yard', kn: 'ಚದರ ಗಜ', factor: 9 },
  { value: 'sqm', en: 'Sq. metre', kn: 'ಚದರ ಮೀಟರ್', factor: 10.7639 },
  { value: 'cent', en: 'Cent', kn: 'ಸೆಂಟ್ಸ್', factor: 435.6 },
  { value: 'gunta', en: 'Gunta', kn: 'ಗುಂಟೆ', factor: 1089 },
  { value: 'acre', en: 'Acre', kn: 'ಎಕರೆ', factor: 43560 },
  { value: 'hectare', en: 'Hectare', kn: 'ಹೆಕ್ಟೇರ್', factor: 107639.104 },
];

export const AGE_BUCKETS = [
  { value: 'new', en: 'New / < 1 yr', kn: 'ಹೊಸದು', min: 0, max: 1 },
  { value: '1-5', en: '1 – 5 yrs', kn: '೧–೫ ವರ್ಷ', min: 1, max: 5 },
  { value: '5-10', en: '5 – 10 yrs', kn: '೫–೧೦ ವರ್ಷ', min: 5, max: 10 },
  { value: '10-20', en: '10 – 20 yrs', kn: '೧೦–೨೦ ವರ್ಷ', min: 10, max: 20 },
  { value: '20+', en: '20+ yrs', kn: '೨೦+ ವರ್ಷ', min: 20 },
];

export const DIMENSIONS = ['20x30', '30x40', '30x50', '40x60', '50x80', '60x90'];

export const FACING = [
  { value: 'east', en: 'East', kn: 'ಪೂರ್ವ' },
  { value: 'west', en: 'West', kn: 'ಪಶ್ಚಿಮ' },
  { value: 'north', en: 'North', kn: 'ಉತ್ತರ' },
  { value: 'south', en: 'South', kn: 'ದಕ್ಷಿಣ' },
  { value: 'north-east', en: 'North-East', kn: 'ಈಶಾನ್ಯ' },
  { value: 'north-west', en: 'North-West', kn: 'ವಾಯುವ್ಯ' },
  { value: 'south-east', en: 'South-East', kn: 'ಆಗ್ನೇಯ' },
  { value: 'south-west', en: 'South-West', kn: 'ನೈಋತ್ಯ' },
];

export const FURNISHING = [
  { value: 'unfurnished', en: 'Unfurnished', kn: 'ಪೀಠೋಪಕರಣ ರಹಿತ' },
  { value: 'semi', en: 'Semi-furnished', kn: 'ಭಾಗಶಃ' },
  { value: 'full', en: 'Fully furnished', kn: 'ಸಂಪೂರ್ಣ' },
];

export const WATER_SOURCES = [
  { value: 'borewell', en: 'Borewell', kn: 'ಕೊಳವೆ ಬಾವಿ' },
  { value: 'openwell', en: 'Open well', kn: 'ತೆರೆದ ಬಾವಿ' },
  { value: 'canal', en: 'Canal', kn: 'ಕಾಲುವೆ' },
  { value: 'river', en: 'River', kn: 'ನದಿ' },
  { value: 'lake', en: 'Lake / Tank', kn: 'ಕೆರೆ' },
  { value: 'rainfed', en: 'Rain-fed', kn: 'ಮಳೆ ಆಶ್ರಿತ' },
];

export const SOIL_TYPES = [
  { value: 'red', en: 'Red soil', kn: 'ಕೆಂಪು ಮಣ್ಣು' },
  { value: 'black', en: 'Black soil', kn: 'ಕಪ್ಪು ಮಣ್ಣು' },
  { value: 'laterite', en: 'Laterite', kn: 'ಜಂಬಿಟ್ಟಿಗೆ ಮಣ್ಣು' },
  { value: 'alluvial', en: 'Alluvial', kn: 'ಮೆಕ್ಕಲು ಮಣ್ಣು' },
  { value: 'sandy', en: 'Sandy', kn: 'ಮರಳು ಮಣ್ಣು' },
];

export const LAND_CONVERSION = [
  { value: 'agricultural', en: 'Agricultural (not converted)', kn: 'ಕೃಷಿ ಭೂಮಿ' },
  { value: 'dc_converted', en: 'DC converted (NA)', kn: 'ಭೂ ಪರಿವರ್ತಿತ' },
  { value: 'in_progress', en: 'Conversion in progress', kn: 'ಪರಿವರ್ತನೆ ಪ್ರಗತಿಯಲ್ಲಿ' },
];

export const AMENITIES = [
  { value: 'lift', en: 'Lift' },
  { value: 'power_backup', en: 'Power backup' },
  { value: 'security', en: '24x7 Security' },
  { value: 'cctv', en: 'CCTV' },
  { value: 'gated', en: 'Gated community' },
  { value: 'gym', en: 'Gym' },
  { value: 'pool', en: 'Swimming pool' },
  { value: 'clubhouse', en: 'Club house' },
  { value: 'garden', en: 'Garden' },
  { value: 'play_area', en: 'Children play area' },
  { value: 'cauvery_water', en: 'Cauvery water' },
  { value: 'borewell', en: 'Borewell' },
  { value: 'rwh', en: 'Rainwater harvesting' },
  { value: 'solar', en: 'Solar' },
  { value: 'gas_pipeline', en: 'Gas pipeline' },
];

// One-tap budget capsules in search: the most a buyer (or tenant, per month) wants to pay, in ₹
export const BUDGETS = {
  buy: [500000, 1000000, 2000000, 2500000, 5000000],
  rent: [5000, 10000, 15000, 25000, 50000],
};

export const SORTS = [
  { value: 'newest', en: 'Newest first' },
  { value: 'price_asc', en: 'Price: low to high' },
  { value: 'price_desc', en: 'Price: high to low' },
  { value: 'area_desc', en: 'Largest area' },
  { value: 'nearest', en: 'Nearest (radius search)' },
];

// Who posted an ad, as the API reports it in owner.type. 'admin' is left out on purpose: those ads don't say who posted them.
export const SELLER_TYPES = {
  user: { en: 'Owner', kn: 'ಮಾಲೀಕರು' },
  agent: { en: 'Agent', kn: 'ಏಜೆಂಟ್' },
};

// A "user" (owner) account can have this many available ads at a time; agents have no limit. Keep in sync with the server.
export const USER_POST_LIMIT = 3;

export const MIN_IMAGES = 2;
export const MAX_IMAGES = 10;
export const MAX_IMAGE_MB = 10;
export const MAX_VIDEO_MB = 30; // keep in sync with MAX_VIDEO_MB in server/.env

const byValue = (list) => Object.fromEntries(list.map((x) => [x.value, x]));
export const LISTING_MAP = byValue(LISTING_TYPES);
export const CATEGORY_MAP = byValue([...CATEGORIES, ...RETIRED_CATEGORIES]);
export const BHK_MAP = byValue(BHK_TYPES);
export const LEVEL_MAP = byValue(LEVELS);
export const AREA_UNIT_MAP = byValue(AREA_UNITS);
export const FACING_MAP = byValue(FACING);
export const FURNISHING_MAP = byValue(FURNISHING);
export const WATER_MAP = byValue(WATER_SOURCES);
export const SOIL_MAP = byValue(SOIL_TYPES);
export const CONVERSION_MAP = byValue(LAND_CONVERSION);
export const AMENITY_MAP = byValue(AMENITIES);
export const AGE_MAP = byValue(AGE_BUCKETS);
