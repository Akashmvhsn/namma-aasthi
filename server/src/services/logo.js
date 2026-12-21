import Setting from '../models/Setting.js';
import { ApiError } from '../utils/http.js';

/*
 * The logo beside the site's name, picked in Admin → Features. The drawings are in the website
 * (client/src/components/SiteLogo.jsx, same keys): the flag with the Gandaberunda, the plain Karnataka
 * flag, or the map of Karnataka in yellow and red.
 */
export const LOGOS = ['emblem', 'flag', 'map'];

const ID = 'logo';
const CACHE_MS = 30 * 1000; // a second server instance picks up a change within this time
let cache = null;

export async function getLogo() {
  if (!cache || Date.now() - cache.at >= CACHE_MS) {
    const doc = await Setting.findById(ID).lean();
    cache = { at: Date.now(), logo: LOGOS.includes(doc?.value) ? doc.value : LOGOS[0] };
  }
  return cache.logo;
}

export async function setLogo(logo, adminId) {
  if (!LOGOS.includes(logo)) throw new ApiError(400, 'Choose one of the three logos');
  await Setting.updateOne({ _id: ID }, { $set: { value: logo, updatedBy: adminId } }, { upsert: true });
  cache = null;
  return getLogo();
}
