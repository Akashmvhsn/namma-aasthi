import User from '../models/User.js';
import { signToken, BLOCKED_MESSAGE } from '../middleware/auth.js';
import { ApiError, asyncHandler } from '../utils/http.js';
import { normalisePhone } from '../utils/propertyInput.js';
import { DISTRICT_MAP } from '../data/karnataka.js';
import { ACCOUNT_TYPES, USER_POST_LIMIT } from '../data/constants.js';
import { countAvailableAds } from '../services/postingService.js';
import { assertFeature } from '../services/features.js';
import { canSendMail, sendMail } from '../services/mailer.js';
import {
  EMAIL_CODE_MINUTES, RESEND_SECONDS, RESET_CODE_TRIES, codeMatches, issueCode, maskEmail, maskPhone, resetEmail,
} from '../services/passwordReset.js';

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

  await assertFeature('registration', 'New sign-ups are paused on Namma Aasthi right now. Please try again later.');
  if (!ACCOUNT_TYPES.includes(accountType)) throw new ApiError(400, 'Choose a User or an Agent account');
  if (accountType === 'agent') await assertFeature('agents', 'Agent accounts are not available right now. Please choose a User account.');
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
  await clearResetRequest(user._id);
  return user;
}

/** They know their password after all: drop any open "forgot password" request and unused code. */
const clearResetRequest = (userId) =>
  User.updateOne(
    { _id: userId, $or: [{ resetRequestedAt: { $exists: true } }, { reset: { $exists: true } }] },
    { $unset: { resetRequestedAt: 1, reset: 1 } }
  );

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

/**
 * POST /api/auth/forgot-password { identifier (phone or email) }
 * Accounts with an email get a 6-digit code by email → { via: 'email', to: 'ak•••@gmail.com' }.
 * Accounts without one, or when the email can't be sent, are listed for the admin, who calls the
 * registered mobile number and gives them a code → { via: 'admin', phone: '98••••••10' }.
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const lookup = identify(req.body.identifier);
  if (!lookup) throw new ApiError(400, 'Enter the mobile number or email you registered with');
  const user = await User.findOne(lookup).select('+reset');
  if (!user) throw new ApiError(404, 'No account uses this mobile number or email. Check it, or create a new account.');
  if (user.blocked) throw new ApiError(403, BLOCKED_MESSAGE);

  if (user.email && canSendMail()) {
    const sentAt = user.reset?.via === 'email' ? user.reset.sentAt : null;
    const wait = sentAt ? RESEND_SECONDS - (Date.now() - sentAt.getTime()) / 1000 : 0;
    if (wait > 0) throw new ApiError(429, `Please wait ${Math.ceil(wait)} seconds before asking for another code`);
    const code = issueCode(user, 'email');
    await user.save();
    try {
      await sendMail(resetEmail(user, code));
      return res.json({ via: 'email', to: maskEmail(user.email), minutes: EMAIL_CODE_MINUTES });
    } catch (err) {
      // the code never arrived: drop it and let the admin help instead
      console.error('[mail] password reset email not sent:', err.message);
      user.reset = undefined;
    }
  }

  user.resetRequestedAt = new Date();
  await user.save();
  res.json({ via: 'admin', phone: maskPhone(user.phone), hasEmail: Boolean(user.email) });
});

/** POST /api/auth/reset-password { identifier, code, password } → logs in with the new password */
export const resetPassword = asyncHandler(async (req, res) => {
  const lookup = identify(req.body.identifier);
  const code = String(req.body.code || '').replace(/\D/g, '');
  const password = String(req.body.password || '');
  if (!lookup) throw new ApiError(400, 'Enter the mobile number or email you registered with');
  if (code.length !== 6) throw new ApiError(400, 'Enter the 6-digit code');
  if (password.length < 6) throw new ApiError(400, 'New password must be at least 6 characters');

  const user = await User.findOne(lookup).select('+reset');
  const r = user?.reset;
  if (!r?.codeHash) throw new ApiError(400, 'There is no reset code for this account. Ask for a new code.');
  if (user.blocked) throw new ApiError(403, BLOCKED_MESSAGE);
  if (r.expires <= new Date()) throw new ApiError(400, 'This code has expired. Ask for a new code.');

  // Count the try before comparing, so guesses sent at the same time can't get past the limit
  const counted = await User.findOneAndUpdate(
    { _id: user._id, 'reset.codeHash': r.codeHash, 'reset.attempts': { $lt: RESET_CODE_TRIES } },
    { $inc: { 'reset.attempts': 1 } },
    { new: true }
  ).select('+reset +password');
  if (!counted) throw new ApiError(429, 'Too many wrong codes. Ask for a new code.');
  if (!codeMatches(counted._id, code, counted.reset.codeHash)) {
    const left = RESET_CODE_TRIES - counted.reset.attempts;
    throw new ApiError(400, left > 0 ? `Wrong code. ${left} ${left === 1 ? 'try' : 'tries'} left.` : 'Too many wrong codes. Ask for a new code.');
  }

  counted.password = password;
  counted.reset = undefined;
  counted.resetRequestedAt = undefined;
  counted.passwordChangedAt = new Date();
  await counted.save();
  authResponse(res, counted);
});

/** GET /api/auth/me */
export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toJSON() });
});

/**
 * PUT /api/auth/me { name?, phone?, email?, district?, accountType?, currentPassword?, newPassword? }
 * Adding, changing or removing the email needs currentPassword: reset codes go to it, so someone holding a
 * signed-in phone could otherwise take the account over.
 */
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

  const newEmail = email === undefined ? user.email : String(email || '').trim().toLowerCase() || undefined;
  const emailChanged = newEmail !== (user.email || undefined);
  if (emailChanged) {
    if (newEmail && !EMAIL_RX.test(newEmail)) throw new ApiError(400, 'Please enter a valid email address');
    if (!currentPassword) throw new ApiError(400, 'Enter your current password to change your email');
    if (!(await user.comparePassword(String(currentPassword)))) throw new ApiError(400, 'Current password is incorrect');
    if (newEmail && (await User.exists({ email: newEmail, _id: { $ne: user._id } }))) {
      throw new ApiError(409, 'This email is already used by another account');
    }
    user.email = newEmail;
  }
  if (!user.phone && !user.email) throw new ApiError(400, 'Keep at least a mobile number or an email');

  if (district !== undefined) user.district = DISTRICT_MAP.has(district) ? district : undefined;

  if (accountType !== undefined && accountType !== user.accountType) {
    if (!ACCOUNT_TYPES.includes(accountType)) throw new ApiError(400, 'Choose a User or an Agent account');
    if (accountType === 'agent') await assertFeature('agents', 'Agent accounts are not available right now.');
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
  if (newPassword || emailChanged) {
    await clearResetRequest(user._id);
    user.resetRequestedAt = undefined; // so the reply doesn't show it either
  }
  res.json({ user: user.toJSON() });
});
