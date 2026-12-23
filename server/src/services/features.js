import Setting from '../models/Setting.js';
import { ApiError } from '../utils/http.js';

/*
 * Parts of the site an admin can switch off for users (Admin → Features). Everything is on until an
 * admin turns it off. The website hides what is off; the API also refuses the actions below, so a hidden
 * feature can't be used by calling the API directly:
 *   chat (new chats and messages), phone (seller numbers), favourites, posting (new ads by non-admins),
 *   registration (new accounts), agents (new agent accounts), videos (uploading ad videos),
 *   pincodeSearch (finding ads by pincode; ads still have one).
 * The rest only change what the website shows.
 */
export const FEATURE_KEYS = [
  'chat', 'phone', 'favourites', 'share',
  'registration', 'agents', 'posting', 'videos',
  'emi', 'map', 'similar',
  'pincodeSearch', 'heroSlider', 'hotAreas', 'budgetChips', 'quotes', 'langToggle',
  'docGuide',
];

const ID = 'features';
const CACHE_MS = 30 * 1000; // a second server instance picks up a change within this time
let cache = null;

const withDefaults = (stored = {}) =>
  Object.fromEntries(FEATURE_KEYS.map((k) => [k, stored[k] !== false]));

async function load() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.doc;
  const doc = await Setting.findById(ID).populate('updatedBy', 'name').lean();
  cache = { at: Date.now(), doc };
  return doc;
}

/** { chat: true, phone: false, … } with every feature present */
export async function getFeatures() {
  return withDefaults((await load())?.value);
}

/** For the admin panel: the switches plus who changed them last and when */
export async function getFeatureSettings() {
  const doc = await load();
  return {
    features: withDefaults(doc?.value),
    updatedAt: doc?.updatedAt || null,
    updatedBy: doc?.updatedBy ? { _id: doc.updatedBy._id, name: doc.updatedBy.name } : null,
  };
}

/** Change some switches: { chat: false }. Unknown names or non-true/false values are refused. */
export async function updateFeatures(patch, adminId) {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) throw new ApiError(400, 'Nothing to change');
  const entries = Object.entries(patch);
  if (!entries.length) throw new ApiError(400, 'Nothing to change');
  const $set = { updatedBy: adminId };
  for (const [key, value] of entries) {
    if (!FEATURE_KEYS.includes(key)) throw new ApiError(400, `Unknown feature: ${key}`);
    if (typeof value !== 'boolean') throw new ApiError(400, `${key} must be on (true) or off (false)`);
    $set[`value.${key}`] = value;
  }
  await Setting.updateOne({ _id: ID }, { $set }, { upsert: true });
  cache = null;
  return getFeatureSettings();
}

export async function isOn(key) {
  return (await getFeatures())[key];
}

/** Throws 403 FEATURE_OFF with a message users can read when the admin has switched the feature off. */
export async function assertFeature(key, message) {
  if (await isOn(key)) return;
  throw new ApiError(403, message, undefined, 'FEATURE_OFF');
}

/** for tests */
export const clearFeatureCache = () => {
  cache = null;
};
