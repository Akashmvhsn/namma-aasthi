import mongoose from 'mongoose';
import User from '../models/User.js';
import Property from '../models/Property.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import { ApiError, asyncHandler, escapeRegex } from '../utils/http.js';
import { removeUploadedFiles, mediaStore, s3Usage } from '../utils/files.js';
import { disconnectUser } from '../services/chatService.js';
import { STATUSES, mergeCategoryCounts } from '../data/constants.js';
import { ADMIN_CODE_HOURS, issueCode } from '../services/passwordReset.js';
import { getFeatureSettings, updateFeatures } from '../services/features.js';
import { setLogo } from '../services/logo.js';
import { parsePermissions, permissionsOf } from '../utils/permissions.js';

const page = (q, max = 50) => {
  const limit = Math.min(Math.max(parseInt(q.limit, 10) || 20, 1), max);
  const p = Math.max(parseInt(q.page, 10) || 1, 1);
  return { limit, page: p, skip: (p - 1) * limit };
};
const superOnly = (req, message) => {
  if (!req.user.superAdmin) throw new ApiError(403, message, undefined, 'NO_ACCESS');
};
const oid = (id, what = 'Item') => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, `${what} not found`);
  return new mongoose.Types.ObjectId(String(id));
};

/** GET /api/admin/stats */
export const stats = asyncHandler(async (_req, res) => {
  const weekAgo = new Date(Date.now() - 7 * 86400000);
  const [
    users, admins, agents, blocked, newUsers, resetRequests,
    byStatus, hidden, newListings, byCategory, byDistrict, byListingType,
    conversations, messages, messagesWeek,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({ accountType: 'agent', role: { $ne: 'admin' } }),
    User.countDocuments({ blocked: true }),
    User.countDocuments({ createdAt: { $gte: weekAgo } }),
    User.countDocuments({ resetRequestedAt: { $exists: true } }),
    Property.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Property.countDocuments({ $or: [{ adminHidden: true }, { ownerBlocked: true }] }),
    Property.countDocuments({ createdAt: { $gte: weekAgo } }),
    Property.aggregate([{ $match: { status: 'active' } }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
    Property.aggregate([{ $match: { status: 'active' } }, { $group: { _id: '$location.district', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }]),
    Property.aggregate([{ $match: { status: 'active' } }, { $group: { _id: '$listingType', count: { $sum: 1 } } }]),
    Conversation.countDocuments(),
    Message.countDocuments(),
    Message.countDocuments({ createdAt: { $gte: weekAgo } }),
  ]);
  const status = Object.fromEntries(byStatus.map((s) => [s._id, s.count]));
  const toList = (rows) => rows.map((r) => ({ key: r._id || 'unknown', count: r.count }));

  // Storage: photos/videos in AWS S3 (when configured) and/or GridFS inside the database (Atlas free tier = 512 MB total)
  const db = mongoose.connection.db;
  const [[media], s3] = await Promise.all([
    db.collection('media.files')
      .aggregate([{ $group: { _id: null, files: { $sum: 1 }, bytes: { $sum: '$length' } } }])
      .toArray(),
    s3Usage(),
  ]);
  let dbBytes = null;
  try {
    const s = await db.stats();
    dbBytes = (s.dataSize || 0) + (s.indexSize || 0);
  } catch {
    /* dbStats not permitted on some tiers */
  }

  res.json({
    storage: { mediaStore: mediaStore(), mediaFiles: media?.files || 0, mediaBytes: media?.bytes || 0, s3, dbBytes },
    users: { total: users, admins, agents, blocked, newThisWeek: newUsers, resetRequests },
    listings: {
      total: (status.active || 0) + (status.sold || 0) + (status.inactive || 0),
      active: status.active || 0,
      sold: status.sold || 0,
      inactive: status.inactive || 0,
      hidden,
      newThisWeek: newListings,
    },
    chat: { conversations, messages, messagesThisWeek: messagesWeek },
    byCategory: toList(mergeCategoryCounts(byCategory)),
    byDistrict: toList(byDistrict),
    byListingType: toList(byListingType),
  });
});

/** GET /api/admin/properties?q&status&district&visibility(hidden|visible)&page&limit */
export const listProperties = asyncHandler(async (req, res) => {
  const q = req.query;
  const { limit, page: p, skip } = page(q);
  const filter = {};
  if (STATUSES.includes(q.status)) filter.status = q.status;
  if (q.district) filter['location.district'] = String(q.district);
  if (q.visibility === 'hidden') filter.$or = [{ adminHidden: true }, { ownerBlocked: true }];
  if (q.visibility === 'visible') Object.assign(filter, { adminHidden: { $ne: true }, ownerBlocked: { $ne: true } });
  if (q.q && String(q.q).trim()) {
    const rx = new RegExp(escapeRegex(String(q.q).trim().slice(0, 80)), 'i');
    const owners = await User.find({ $or: [{ name: rx }, { email: rx }] }).select('_id').limit(200).lean();
    filter.$and = [{ $or: [{ title: rx }, { 'location.locality': rx }, { 'location.taluk': rx }, { 'location.pincode': rx }, { owner: { $in: owners.map((o) => o._id) } }] }];
  }
  const [items, total] = await Promise.all([
    Property.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-description')
      .populate('owner', 'name email phone blocked')
      .lean(),
    Property.countDocuments(filter),
  ]);
  res.json({ items, total, page: p, pages: Math.ceil(total / limit) });
});

/** PATCH /api/admin/properties/:id { adminHidden?, adminNote?, status? } */
export const moderateProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(oid(req.params.id, 'Property'));
  if (!property) throw new ApiError(404, 'Property not found');
  const { adminHidden, adminNote, status } = req.body;
  if (adminHidden !== undefined) property.adminHidden = Boolean(adminHidden);
  if (adminNote !== undefined) property.adminNote = String(adminNote || '').trim().slice(0, 300) || undefined;
  if (!property.adminHidden) property.adminNote = undefined; // a note only makes sense while hidden
  if (status !== undefined) {
    if (!STATUSES.includes(status)) throw new ApiError(400, 'Invalid status');
    property.status = status;
  }
  await property.save();
  await property.populate('owner', 'name email phone blocked');
  res.json({ property });
});

/** DELETE /api/admin/properties/:id */
export const deleteProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(oid(req.params.id, 'Property'));
  if (!property) throw new ApiError(404, 'Property not found');
  const files = [...property.images.map((i) => i.filename), property.video?.filename];
  await property.deleteOne();
  await removeUploadedFiles(files);
  res.json({ ok: true });
});

/** GET /api/admin/users?q&role(user|agent|admin)&blocked&reset(asked)&page&limit */
export const listUsers = asyncHandler(async (req, res) => {
  const q = req.query;
  const { limit, page: p, skip } = page(q);
  const filter = {};
  if (q.role === 'admin' || q.role === 'user') filter.role = q.role;
  if (q.role === 'user') filter.accountType = { $ne: 'agent' };
  if (q.role === 'agent') Object.assign(filter, { role: 'user', accountType: 'agent' });
  if (q.blocked === 'true') filter.blocked = true;
  if (q.blocked === 'false') filter.blocked = { $ne: true };
  if (q.reset === 'asked') filter.resetRequestedAt = { $exists: true };
  if (q.q && String(q.q).trim()) {
    const rx = new RegExp(escapeRegex(String(q.q).trim().slice(0, 80)), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }
  const [users, total] = await Promise.all([
    User.find(filter).sort(q.reset === 'asked' ? { resetRequestedAt: -1 } : { createdAt: -1 }).skip(skip).limit(limit).select('-favorites +reset').lean(),
    User.countDocuments(filter),
  ]);
  const counts = await Property.aggregate([
    { $match: { owner: { $in: users.map((u) => u._id) } } },
    { $group: { _id: '$owner', total: { $sum: 1 }, active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } } } },
  ]);
  const byOwner = Object.fromEntries(counts.map((c) => [String(c._id), c]));
  const items = users.map(({ reset, ...u }) => ({
    ...u,
    permissions: u.role === 'admin' ? permissionsOf(u) : undefined,
    // a code an admin gave on a call that hasn't been used yet
    resetCodeUntil: reset?.via === 'admin' && reset.expires > new Date() ? reset.expires : undefined,
    listings: byOwner[String(u._id)]?.total || 0,
    activeListings: byOwner[String(u._id)]?.active || 0,
  }));
  res.json({ items, total, page: p, pages: Math.ceil(total / limit) });
});

/**
 * PATCH /api/admin/users/:id { role?, permissions?, blocked?, blockedReason? }
 * Role and permissions are the super admin's to change. role 'admin' needs permissions: what they may do.
 */
export const updateUser = asyncHandler(async (req, res) => {
  const id = oid(req.params.id, 'User');
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  const self = user._id.equals(req.user._id);
  const { role, permissions, blocked, blockedReason } = req.body;

  if (role !== undefined || permissions !== undefined) {
    superOnly(req, 'Only the super admin can add or remove admins and change their access');
    if (role !== undefined && !['user', 'admin'].includes(role)) throw new ApiError(400, 'Invalid role');
    if (user.superAdmin) throw new ApiError(400, 'The super admin always has full access');
    const becomes = role ?? user.role;
    if (becomes === 'admin') {
      if (user.blocked) throw new ApiError(400, 'Unblock this account first');
      user.permissions = parsePermissions(permissions);
    } else {
      if (permissions !== undefined) throw new ApiError(400, 'Only admins have access settings');
      user.permissions = undefined;
    }
    user.role = becomes;
  }

  if (blocked !== undefined) {
    if (self) throw new ApiError(400, 'You cannot block your own account');
    if (blocked && user.role === 'admin') throw new ApiError(400, 'Remove admin access before blocking this account');
    user.blocked = Boolean(blocked);
    user.blockedReason = user.blocked ? String(blockedReason || '').trim().slice(0, 300) || undefined : undefined;
    // Hide / restore all of the user's listings, and kick them out of live chat.
    await Property.updateMany({ owner: user._id }, { $set: { ownerBlocked: user.blocked } }, { timestamps: false });
    if (user.blocked) disconnectUser(user._id);
  }

  await user.save();
  res.json({ user: user.toJSON() });
});

/**
 * POST /api/admin/users/:id/reset-code → { code, expires }
 * For users who forgot their password and have no email: call their registered mobile, check it's them, and
 * read out this one-time code. They enter it at Login → Forgot password. Only the super admin can do this for
 * another admin.
 */
export const resetCode = asyncHandler(async (req, res) => {
  const id = oid(req.params.id, 'User');
  const user = await User.findById(id).select('+reset');
  if (!user) throw new ApiError(404, 'User not found');
  // A signed-in admin changes their own password in their profile (that needs the current password,
  // so a borrowed session can't be used to take the account over).
  if (user._id.equals(req.user._id)) throw new ApiError(400, "That's your own account: change your password in your profile instead");
  // whoever has the code can sign in as that admin
  if (user.role === 'admin') superOnly(req, 'Only the super admin can give an admin a reset code');
  if (user.blocked) throw new ApiError(400, 'Unblock this account first');
  const code = issueCode(user, 'admin');
  await user.save();
  res.json({ code, expires: user.reset.expires, hours: ADMIN_CODE_HOURS });
});

/** DELETE /api/admin/users/:id — removes the account and all of its listings (+ files) */
export const deleteUser = asyncHandler(async (req, res) => {
  const id = oid(req.params.id, 'User');
  if (id.equals(req.user._id)) throw new ApiError(400, 'You cannot delete your own account here');
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'admin') throw new ApiError(400, 'Remove admin access before deleting this account');

  const props = await Property.find({ owner: id }).select('images video').lean();
  const files = props.flatMap((p) => [...(p.images || []).map((i) => i.filename), p.video?.filename]);
  await Property.deleteMany({ owner: id });
  await User.updateMany({ favorites: { $in: props.map((p) => p._id) } }, { $pull: { favorites: { $in: props.map((p) => p._id) } } });
  await user.deleteOne();
  disconnectUser(id);
  await removeUploadedFiles(files);
  res.json({ ok: true, removedListings: props.length });
});

/** GET /api/admin/features: the on/off switches, and who changed them last */
export const featureSettings = asyncHandler(async (_req, res) => {
  res.json(await getFeatureSettings());
});

/** PATCH /api/admin/features { chat: false, … } */
export const changeFeatures = asyncHandler(async (req, res) => {
  res.json(await updateFeatures(req.body, req.user._id));
});

/** PATCH /api/admin/logo { logo: 'emblem' | 'flag' | 'map' } */
export const changeLogo = asyncHandler(async (req, res) => {
  res.json({ logo: await setLogo(req.body?.logo, req.user._id) });
});
