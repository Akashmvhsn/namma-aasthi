import mongoose from 'mongoose';
import User, { sellerType } from '../models/User.js';
import Property, { PUBLIC_FILTER } from '../models/Property.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { assertFeature } from '../services/features.js';

/** POST /api/users/favorites/:propertyId — toggle */
export const toggleFavorite = asyncHandler(async (req, res) => {
  await assertFeature('favourites', 'Favourites are turned off on Namma Aasthi right now.');
  const { propertyId } = req.params;
  if (!mongoose.isValidObjectId(propertyId)) throw new ApiError(400, 'Invalid property');
  const exists = await Property.exists({ _id: propertyId });
  if (!exists) throw new ApiError(404, 'Property not found');

  const isFav = req.user.favorites.some((f) => String(f) === propertyId);
  const update = isFav ? { $pull: { favorites: propertyId } } : { $addToSet: { favorites: propertyId } };
  const user = await User.findByIdAndUpdate(req.user._id, update, { new: true });
  res.json({ favorites: user.favorites, isFavorite: !isFav });
});

/** GET /api/users/favorites */
export const getFavorites = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'favorites',
    select: '-contactPhone -description',
    match: { status: { $ne: 'inactive' }, adminHidden: { $ne: true }, ownerBlocked: { $ne: true } },
  });
  res.json({ items: (user.favorites || []).filter(Boolean) });
});

/** GET /api/users/:id/profile — public seller profile */
export const publicProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new ApiError(404, 'User not found');
  const user = await User.findById(id).select('name avatar createdAt district blocked role accountType').lean();
  if (!user || user.blocked) throw new ApiError(404, 'User not found');
  const items = await Property.find({ owner: id, ...PUBLIC_FILTER })
    .sort({ createdAt: -1 })
    .select('-contactPhone -description')
    .lean();
  const { blocked, role, accountType, ...shown } = user;
  res.json({ user: { ...shown, type: sellerType(user) }, items });
});
