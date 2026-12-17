import User from '../models/User.js';
import { signToken, BLOCKED_MESSAGE } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { normalisePhone } from '../utils/propertyInput.js';
import { DISTRICT_MAP } from '../data/karnataka.js';
import { ACCOUNT_TYPES, USER_POST_LIMIT } from '../data/constants.js';
import { countAvailableAds } from '../services/postingService.js';

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const authResponse = (res, user, status = 200) =>
  res.status(status).json({ token: signToken(user._id), user: user.toJSON() });

/** "9876543210", "+91 98765 43210" or "you@gmail.com" → a Mongo lookup ({ phone } or { email }). */
export function identify(raw) {
  const value = String(raw ?? '').trim();
  if (!value) return null;
  if (value.includes('@')) return EMAIL_RX.test(value) ? { email: value.toLowerCase() } : null;
  const phone = normalisePhone(value);
  return phone ? { phone } : null;
}

/**
 * POST /api/auth/register { name, phone (required), email? (optional), password, accountType? ('user' | 'agent') }
 * The same password works for login with either the phone number or the email.
 */
export const register = asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const phone = normalisePhone(req.body.phone);
  const email = String(req.body.email || '').trim().toLowerCase() || undefined;
  const password = String(req.body.password || '');
  const accountType = req.body.accountType || 'user';

  if (!ACCOUNT_TYPES.includes(accountType)) throw new ApiError(400, 'Choose a User or an Agent account');
  if (name.length < 2) throw new ApiError(400, 'Please enter your name');
  if (!phone) throw new ApiError(400, 'A valid 10-digit mobile number is required');
  if (email && !EMAIL_RX.test(email)) throw new ApiError(400, 'Please enter a valid email address (or leave it empty)');
  if (password.length < 6) throw new ApiError(400, 'Password must be at least 6 characters');

  if (await User.exists({ phone })) {
    throw new ApiError(409, 'This mobile number is already registered. Please login.');
  }
  if (email && (await User.exists({ email }))) {
    throw new ApiError(409, 'This email is already registered. Please login.');
  }
  const user = await User.create({ name, phone, email, password, accountType });
  authResponse(res, user, 201);
});

/** Shared check used by both the user and the admin login. `identifier` = phone or email. */
export async function verifyCredentials(body) {
  const lookup = identify(body.identifier ?? body.email ?? body.phone);
  const password = String(body.password || '');
  if (!lookup || !password) throw new ApiError(400, 'Enter your mobile number or email, and your password');

  const user = await User.findOne(lookup).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid mobile number / email or password');
  }
  if (user.blocked) throw new ApiError(403, BLOCKED_MESSAGE);
  return user;
}

/** POST /api/auth/login { identifier (phone or email), password } */
export const login = asyncHandler(async (req, res) => {
  authResponse(res, await verifyCredentials(req.body));
});

/** POST /api/admin/login { identifier, password } — succeeds only for accounts with role "admin" */
export const adminLogin = asyncHandler(async (req, res) => {
  const user = await verifyCredentials(req.body);
  if (user.role !== 'admin') throw new ApiError(403, 'This account does not have admin access · ನಿರ್ವಾಹಕ ಪ್ರವೇಶವಿಲ್ಲ');
  authResponse(res, user);
});

/** GET /api/auth/me */
export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toJSON() });
});

/** PUT /api/auth/me { name?, phone?, email?, district?, accountType?, currentPassword?, newPassword? } */
export const updateMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const { name, phone, email, district, accountType, currentPassword, newPassword } = req.body;

  if (name !== undefined) {
    const n = String(name).trim();
    if (n.length < 2) throw new ApiError(400, 'Please enter your name');
    user.name = n.slice(0, 60);
  }

  if (phone !== undefined) {
    const p = normalisePhone(phone);
    if (!p) throw new ApiError(400, 'A valid 10-digit mobile number is required');
    if (p !== user.phone && (await User.exists({ phone: p, _id: { $ne: user._id } }))) {
      throw new ApiError(409, 'This mobile number is already used by another account');
    }
    user.phone = p;
  }

  if (email !== undefined) {
    const e = String(email || '').trim().toLowerCase();
    if (!e) {
      user.email = undefined;
    } else {
      if (!EMAIL_RX.test(e)) throw new ApiError(400, 'Please enter a valid email address');
      if (e !== user.email && (await User.exists({ email: e, _id: { $ne: user._id } }))) {
        throw new ApiError(409, 'This email is already used by another account');
      }
      user.email = e;
    }
  }
  if (!user.phone && !user.email) throw new ApiError(400, 'Keep at least a mobile number or an email');

  if (district !== undefined) user.district = DISTRICT_MAP.has(district) ? district : undefined;

  if (accountType !== undefined && accountType !== user.accountType) {
    if (!ACCOUNT_TYPES.includes(accountType)) throw new ApiError(400, 'Choose a User or an Agent account');
    if (accountType === 'user' && user.role !== 'admin') {
      const available = await countAvailableAds(user._id);
      if (available > USER_POST_LIMIT) {
        throw new ApiError(400, `A user account can have ${USER_POST_LIMIT} available ads and you have ${available}. Mark some as sold or delete them first.`);
      }
    }
    user.accountType = accountType;
  }

  if (newPassword) {
    if (String(newPassword).length < 6) throw new ApiError(400, 'New password must be at least 6 characters');
    if (!(await user.comparePassword(String(currentPassword || '')))) {
      throw new ApiError(400, 'Current password is incorrect');
    }
    user.password = String(newPassword);
  }

  await user.save();
  res.json({ user: user.toJSON() });
});
