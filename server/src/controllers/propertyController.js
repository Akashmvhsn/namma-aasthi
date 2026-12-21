import mongoose from 'mongoose';
import Property, { PUBLIC_FILTER } from '../models/Property.js';
import { ApiError, asyncHandler, escapeRegex } from '../utils/http.js';
import { can } from '../utils/permissions.js';
import { parsePropertyInput, PINCODE_RX } from '../utils/propertyInput.js';
import { removeUploadedFiles, storeFile, storeFiles } from '../utils/files.js';
import { sellerType } from '../models/User.js';
import { assertCanPost, postingQuota } from '../services/postingService.js';
import { assertFeature, isOn } from '../services/features.js';
import { HOT_AREA_MAP, HOT_AREAS } from '../data/hotAreas.js';

/** Upload new images + optional video; on any failure, remove what was already stored. */
async function storeMedia(images, video) {
  const storedImages = await storeFiles(images, 'image');
  try {
    const storedVideo = video ? await storeFile(video, 'video') : undefined;
    return { storedImages, storedVideo };
  } catch (err) {
    await removeUploadedFiles(storedImages.map((i) => i.filename));
    throw err;
  }
}
const mediaNames = ({ storedImages, storedVideo }) => [...storedImages.map((i) => i.filename), storedVideo?.filename];
import {
  LISTING_TYPES, ALL_CATEGORIES, BHK_TYPES, LEVELS, AREA_UNITS, FACING, FURNISHING, MIN_IMAGES, MAX_IMAGES, MAX_IMAGE_MB, STATUSES,
  canonicalCategory, storedCategories,
} from '../data/constants.js';

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  price_asc: { price: 1, _id: -1 },
  price_desc: { price: -1, _id: -1 },
  area_desc: { areaSqft: -1, _id: -1 },
};

const csv = (v, allowed) =>
  v ? String(v).split(',').map((s) => s.trim()).filter((s) => allowed.includes(s)) : [];
const numParam = (v) => {
  if (v === undefined || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};
const range = (min, max) => {
  const r = {};
  if (min !== undefined) r.$gte = min;
  if (max !== undefined) r.$lte = max;
  return Object.keys(r).length ? r : null;
};

const parseData = (req) => {
  try {
    return typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body;
  } catch {
    throw new ApiError(400, 'Invalid property data');
  }
};

const checkImageSizes = (files = []) => {
  const tooBig = files.find((f) => f.size > MAX_IMAGE_MB * 1024 * 1024);
  if (tooBig) throw new ApiError(400, `Each image must be under ${MAX_IMAGE_MB} MB (${tooBig.originalname})`);
};

/** Ads whose owner typed this area's name as the locality (the same name can exist in another district).
 *  Initials match with or without dots and spaces: "JP Nagar", "J.P. Nagar", "J P Nagar". */
const namedAfter = ({ name, district }) => {
  const words = name.match(/[A-Z](?=[A-Z])|[^\s.-]+/g).map(escapeRegex);
  return {
    'location.district': district,
    'location.locality': new RegExp(`(^|[^\\p{L}])${words.join('[\\s.-]*')}`, 'iu'),
  };
};

/**
 * GET /api/properties
 * Filters: q, area (hot area ids, comma separated), pincode, district, taluk, listingType, category, bhk, minPrice, maxPrice, minAge, maxAge,
 *          minArea, maxArea, areaUnit, dimension (e.g. 30x40), facing, furnishing,
 *          lat, lng, radius (km), sort, page, limit, owner
 * Pincodes can't be searched (pincode, or a pincode in q) while the admin has switched pincode search off.
 */
export const listProperties = asyncHandler(async (req, res) => {
  const q = req.query;
  const filter = { ...PUBLIC_FILTER };
  const and = [];

  if (q.district) filter['location.district'] = String(q.district);
  if (q.taluk) filter['location.taluk'] = String(q.taluk);

  // Hot area: ads with its pincode, or with its name as the locality. A whole town (Hassan) also covers its taluk.
  if (q.area) {
    const areas = csv(q.area, [...HOT_AREA_MAP.keys()]).map((id) => HOT_AREA_MAP.get(id));
    and.push(areas.length
      ? {
        $or: areas.flatMap((a) => [
          { 'location.pincode': a.pincode },
          namedAfter(a),
          ...(a.name === a.taluk ? [{ 'location.district': a.district, 'location.taluk': a.taluk }] : []),
        ]),
      }
      : { _id: null }); // unknown area: no results, rather than every ad
  }
  // Pincode: exact. Ads from before the pincode was required have none; those match by the area's name instead.
  const pincode = String(q.pincode || '').trim();
  if (pincode) {
    await assertFeature('pincodeSearch', 'Search by pincode is turned off right now. Please search by district or area.');
    const sameArea = PINCODE_RX.test(pincode) ? HOT_AREAS.filter((a) => a.pincode === pincode) : [];
    and.push({ $or: [{ 'location.pincode': pincode }, ...sameArea.map((a) => ({ 'location.pincode': null, ...namedAfter(a) }))] });
  }

  const listingTypes = csv(q.listingType, LISTING_TYPES);
  if (listingTypes.length) filter.listingType = { $in: listingTypes };
  const categories = csv(q.category, ALL_CATEGORIES);
  if (categories.length) filter.category = { $in: categories.flatMap(storedCategories) };
  const bhks = csv(q.bhk, BHK_TYPES);
  if (bhks.length) filter.bhk = { $in: bhks };
  const levels = csv(q.levels, LEVELS);
  if (levels.length) filter.levels = { $in: levels };
  const facing = csv(q.facing, FACING);
  if (facing.length) filter.facing = { $in: facing };
  const furnishing = csv(q.furnishing, FURNISHING);
  if (furnishing.length) filter.furnishing = { $in: furnishing };

  const price = range(numParam(q.minPrice), numParam(q.maxPrice));
  if (price) filter.price = price;

  // Age buckets are half-open: minAge <= age < maxAge (e.g. "5–10 yrs")
  const minAge = numParam(q.minAge);
  const maxAge = numParam(q.maxAge);
  if (minAge !== undefined || maxAge !== undefined) {
    filter.ageYears = {};
    if (minAge !== undefined) filter.ageYears.$gte = minAge;
    if (maxAge !== undefined) filter.ageYears.$lt = maxAge;
  }

  const factor = AREA_UNITS[q.areaUnit] || 1;
  const minArea = numParam(q.minArea);
  const maxArea = numParam(q.maxArea);
  const area = range(
    minArea !== undefined ? Math.floor(minArea * factor) : undefined,
    maxArea !== undefined ? Math.ceil(maxArea * factor) : undefined
  );
  if (area) filter.areaSqft = area;

  const dim = /^(\d{1,4})\s*[xX×*]\s*(\d{1,4})$/.exec(String(q.dimension || '').trim());
  if (dim) {
    const [a, b] = [Number(dim[1]), Number(dim[2])];
    and.push({
      $or: [
        { 'dimensions.length': a, 'dimensions.breadth': b },
        { 'dimensions.length': b, 'dimensions.breadth': a },
      ],
    });
  }

  if (q.q && String(q.q).trim()) {
    const rx = new RegExp(escapeRegex(String(q.q).trim().slice(0, 80)), 'i');
    and.push({
      $or: [
        { title: rx }, { description: rx }, { 'location.locality': rx },
        { 'location.taluk': rx }, { 'location.district': rx }, { 'location.address': rx },
        ...((await isOn('pincodeSearch')) ? [{ 'location.pincode': rx }] : []),
      ],
    });
  }

  if (q.owner && mongoose.isValidObjectId(q.owner)) filter.owner = new mongoose.Types.ObjectId(String(q.owner));
  if (and.length) filter.$and = and;

  const limit = Math.min(Math.max(parseInt(q.limit, 10) || 12, 1), 48);
  const page = Math.max(parseInt(q.page, 10) || 1, 1);
  const sortKey = q.sort === 'nearest' || SORTS[q.sort] ? q.sort : 'newest';

  const lat = numParam(q.lat);
  const lng = numParam(q.lng);
  const hasGeo = lat !== undefined && lng !== undefined && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  const radiusKm = Math.min(Math.max(numParam(q.radius) || 10, 0.5), 500);

  const pipeline = [];
  if (hasGeo) {
    pipeline.push({
      $geoNear: {
        near: { type: 'Point', coordinates: [lng, lat] },
        distanceField: 'distance', // metres
        maxDistance: radiusKm * 1000,
        spherical: true,
        query: filter,
      },
    });
  } else {
    pipeline.push({ $match: filter });
  }
  if (!(hasGeo && sortKey === 'nearest')) pipeline.push({ $sort: SORTS[sortKey] || SORTS.newest });

  pipeline.push({
    $facet: {
      items: [
        { $skip: (page - 1) * limit },
        { $limit: limit },
        { $project: { contactPhone: 0, description: 0, __v: 0 } },
        {
          $lookup: {
            from: 'users',
            localField: 'owner',
            foreignField: '_id',
            as: 'owner',
            pipeline: [{ $project: { name: 1, avatar: 1 } }],
          },
        },
        { $unwind: { path: '$owner', preserveNullAndEmptyArrays: true } },
      ],
      total: [{ $count: 'count' }],
    },
  });

  const [result] = await Property.aggregate(pipeline);
  const total = result?.total[0]?.count || 0;
  res.json({ items: result?.items || [], total, page, limit, pages: Math.ceil(total / limit) });
});

/** GET /api/properties/mine */
export const myProperties = asyncHandler(async (req, res) => {
  const items = await Property.find({ owner: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({ items });
});

/** GET /api/properties/quota — how many ads this account may still post */
export const getQuota = asyncHandler(async (req, res) => {
  res.json(await postingQuota(req.user));
});

/** GET /api/properties/:id — public. Phone number is NOT included (needs login). */
export const getProperty = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Property not found');
  const property = await Property.findById(id).populate('owner', 'name avatar createdAt phone role accountType').lean();
  if (!property) throw new ApiError(404, 'Property not found');

  const ownerId = String(property.owner?._id || property.owner);
  const isOwner = Boolean(req.user && String(req.user._id) === ownerId);
  const seesHidden = can(req.user, 'listings.view');
  const hidden = property.status === 'inactive' || property.adminHidden || property.ownerBlocked;
  if (hidden && !isOwner && !seesHidden) throw new ApiError(404, 'This ad is no longer available');

  if (!isOwner) {
    Property.updateOne({ _id: id }, { $inc: { views: 1 } }, { timestamps: false }).catch(() => {});
  }

  const { contactPhone, owner, ...rest } = property;
  const type = sellerType(owner);
  res.json({
    property: {
      ...rest,
      owner: owner && { _id: owner._id, name: owner.name, avatar: owner.avatar, createdAt: owner.createdAt, type },
      hasPhone: Boolean(contactPhone || owner?.phone),
      chatEnabled: type !== 'admin', // the admin's own ads take phone calls only
      isOwner,
      isFavorite: Boolean(req.user?.favorites?.some((f) => String(f) === String(id))),
    },
  });
});

/** GET /api/properties/:id/contact — logged-in users only */
export const getContact = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Property not found');
  const property = await Property.findById(req.params.id).populate('owner', 'name phone').lean();
  if (!property) throw new ApiError(404, 'Property not found');
  const privileged = can(req.user, 'listings.view') || String(property.owner?._id) === String(req.user._id);
  if ((property.adminHidden || property.ownerBlocked) && !privileged) throw new ApiError(404, 'This ad is no longer available');
  if (!privileged) await assertFeature('phone', 'Phone numbers are hidden on Namma Aasthi right now.');
  const phone = property.contactPhone || property.owner?.phone;
  if (!phone) throw new ApiError(404, 'The seller has not shared a phone number');
  res.json({ name: property.owner?.name, phone });
});

/** GET /api/properties/:id/similar */
export const similarProperties = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.json({ items: [] });
  const p = await Property.findById(req.params.id).select('location listingType category').lean();
  if (!p) return res.json({ items: [] });
  const items = await Property.find({
    _id: { $ne: p._id },
    ...PUBLIC_FILTER,
    'location.district': p.location.district,
    listingType: p.listingType,
  })
    .sort({ createdAt: -1 })
    .limit(18)
    .select('-contactPhone -description')
    .lean();
  // prefer the same category first (stable sort keeps newest-first within each group)
  const same = (x) => canonicalCategory(x.category) === canonicalCategory(p.category);
  items.sort((a, b) => same(b) - same(a));
  res.json({ items: items.slice(0, 6) });
});

/** POST /api/properties (multipart: data=<json>, images[], video) */
export const createProperty = asyncHandler(async (req, res) => {
  const images = req.files?.images || [];
  const video = req.files?.video?.[0];
  if (req.user.role !== 'admin') await assertFeature('posting', 'Posting new ads is paused on Namma Aasthi right now. Please try again later.');
  if (video) await assertFeature('videos', 'Videos are turned off right now. Please post the ad without a video.');
  await assertCanPost(req.user);
  checkImageSizes(images);
  if (images.length < MIN_IMAGES) throw new ApiError(400, `Please add at least ${MIN_IMAGES} photos of the property`);
  if (images.length > MAX_IMAGES) throw new ApiError(400, `Maximum ${MAX_IMAGES} images allowed`);

  const data = parsePropertyInput(parseData(req));
  if (!req.user.phone && !data.contactPhone) {
    throw new ApiError(400, 'Please add your mobile number (in your profile or in the Contact section) before posting');
  }
  const media = await storeMedia(images, video);
  let property;
  try {
    property = await Property.create({
      ...data,
      contactPhone: data.contactPhone || req.user.phone || undefined,
      images: media.storedImages,
      video: media.storedVideo,
      owner: req.user._id,
    });
  } catch (err) {
    await removeUploadedFiles(mediaNames(media));
    throw err;
  }
  res.status(201).json({ property });
});

const loadOwned = async (id, user) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'Property not found');
  const property = await Property.findById(id);
  if (!property) throw new ApiError(404, 'Property not found');
  if (!property.owner.equals(user._id)) throw new ApiError(403, 'You can only manage your own ads');
  return property;
};

/** PUT /api/properties/:id (multipart: data=<json incl. keepImages[], removeVideo>, images[], video) */
export const updateProperty = asyncHandler(async (req, res) => {
  const property = await loadOwned(req.params.id, req.user);
  const newImages = req.files?.images || [];
  const newVideo = req.files?.video?.[0];
  if (newVideo) await assertFeature('videos', 'Videos are turned off right now. Please save the ad without a new video.');
  checkImageSizes(newImages);

  const raw = parseData(req);
  const data = parsePropertyInput(raw, { currentCategory: property.category });
  if (req.user.role === 'admin' && !data.contactPhone && !req.user.phone) {
    throw new ApiError(400, 'Please add a mobile number: buyers can only call for ads posted by the admin');
  }

  const keep = Array.isArray(raw.keepImages) ? raw.keepImages : property.images.map((i) => i.filename);
  const kept = property.images.filter((i) => keep.includes(i.filename) || keep.includes(i.url));
  const removed = property.images.filter((i) => !kept.includes(i));
  const total = kept.length + newImages.length;
  if (total < MIN_IMAGES) throw new ApiError(400, `Please keep at least ${MIN_IMAGES} photos`);
  if (total > MAX_IMAGES) throw new ApiError(400, `Maximum ${MAX_IMAGES} images allowed`);

  const media = await storeMedia(newImages, newVideo);
  const filesToDelete = removed.map((i) => i.filename);
  let video = property.video?.url ? { url: property.video.url, filename: property.video.filename } : undefined;
  if (media.storedVideo) {
    if (video) filesToDelete.push(video.filename);
    video = media.storedVideo;
  } else if (raw.removeVideo && video) {
    filesToDelete.push(video.filename);
    video = undefined;
  }

  Object.assign(property, data, {
    images: [...kept.map((i) => ({ url: i.url, filename: i.filename })), ...media.storedImages],
    video,
  });
  if (!data.contactPhone) property.contactPhone = req.user.phone || undefined;
  try {
    await property.save();
  } catch (err) {
    await removeUploadedFiles(mediaNames(media));
    throw err;
  }
  await removeUploadedFiles(filesToDelete);
  res.json({ property });
});

/** PATCH /api/properties/:id/status { status } */
export const updateStatus = asyncHandler(async (req, res) => {
  const property = await loadOwned(req.params.id, req.user);
  if (!STATUSES.includes(req.body.status)) throw new ApiError(400, 'Invalid status');
  if (property.status === 'sold' && req.body.status !== 'sold') await assertCanPost(req.user); // takes up a place again
  property.status = req.body.status;
  await property.save();
  res.json({ property });
});

/** DELETE /api/properties/:id */
export const deleteProperty = asyncHandler(async (req, res) => {
  const property = await loadOwned(req.params.id, req.user);
  const files = [...property.images.map((i) => i.filename), property.video?.filename];
  await property.deleteOne();
  await removeUploadedFiles(files);
  res.json({ ok: true });
});
