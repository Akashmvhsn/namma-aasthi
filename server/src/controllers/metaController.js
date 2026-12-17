import Property, { PUBLIC_FILTER } from '../models/Property.js';
import { DISTRICTS } from '../data/karnataka.js';
import { HOT_CITIES } from '../data/hotAreas.js';
import { asyncHandler } from '../utils/http.js';

/** GET /api/meta/locations — districts + taluks of Karnataka, and the hot cities / areas with their pincodes */
export const getLocations = (_req, res) => {
  res.set('Cache-Control', 'public, max-age=86400');
  res.json({ districts: DISTRICTS, hotCities: HOT_CITIES });
};

/** GET /api/meta/stats — listing counts for the home page */
export const getStats = asyncHandler(async (_req, res) => {
  const [byDistrict, byType, total] = await Promise.all([
    Property.aggregate([{ $match: PUBLIC_FILTER }, { $group: { _id: '$location.district', count: { $sum: 1 } } }]),
    Property.aggregate([{ $match: PUBLIC_FILTER }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
    Property.countDocuments(PUBLIC_FILTER),
  ]);
  res.json({
    total,
    byDistrict: Object.fromEntries(byDistrict.map((d) => [d._id, d.count])),
    byCategory: Object.fromEntries(byType.map((d) => [d._id, d.count])),
  });
});
