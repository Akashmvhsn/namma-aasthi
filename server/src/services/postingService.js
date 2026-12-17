import Property from '../models/Property.js';
import { USER_POST_LIMIT } from '../data/constants.js';
import { ApiError } from '../utils/http.js';

/** Ads that take up a place. Sold and deleted ads don't; hidden ones do, as the owner can show them again any time. */
export const countAvailableAds = (userId) => Property.countDocuments({ owner: userId, status: { $ne: 'sold' } });

/** { limit, used, canPost }. limit = null means no limit (agents and admins). */
export async function postingQuota(user) {
  const limit = user.role === 'admin' || user.accountType === 'agent' ? null : USER_POST_LIMIT;
  const used = await countAvailableAds(user._id);
  return { limit, used, canPost: limit === null || used < limit };
}

/** Throws 403 POST_LIMIT when a "user" account already has its maximum number of available ads. */
export async function assertCanPost(user) {
  const { limit, canPost } = await postingQuota(user);
  if (canPost) return;
  throw new ApiError(
    403,
    `You already have ${limit} available ads. Mark one as sold or delete it, or switch to an agent account to post more.`,
    undefined,
    'POST_LIMIT'
  );
}
